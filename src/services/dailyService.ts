import {
  doc,
  onSnapshot,
  runTransaction,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { getDailyPrompts, PROMPT_MAP } from '../data/prompts';
import type {
  DailyBoardState,
  EntityOption,
  PlayerDailyEntry,
  Submission,
} from '../types/game';
import { matchEntity } from '../utils/hebrewMatch';
import { evaluateAnswer } from '../utils/scoring';
import { resolveAnswerFromWikidata } from './wikidataService';

export const ROUND_DURATION_SEC = 60;
const TOTAL_ROUNDS = 7;
const GROUP_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const LOCAL_STORAGE_PREFIX = 'al_hakatze_daily_';
const CHANNEL_NAME = 'al-hakatze-daily';

export function generateGroupCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += GROUP_CODE_CHARS[Math.floor(Math.random() * GROUP_CODE_CHARS.length)];
  }
  return code;
}

export function getOrCreateClientId(): string {
  const key = 'al_hakatze_player_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = `p_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

export function getStoredProfile(): { name: string; avatar: string } {
  return {
    name: localStorage.getItem('al_hakatze_name') ?? '',
    avatar: localStorage.getItem('al_hakatze_avatar') ?? '🦊',
  };
}

export function saveProfile(name: string, avatar: string) {
  localStorage.setItem('al_hakatze_name', name.trim());
  localStorage.setItem('al_hakatze_avatar', avatar);
}

function boardStorageKey(dateKey: string, groupCode: string): string {
  return `${LOCAL_STORAGE_PREFIX}${dateKey}_${groupCode.toUpperCase()}`;
}

function buildEmptyBoard(dateKey: string, groupCode: string): DailyBoardState {
  return {
    dateKey,
    groupCode: groupCode.toUpperCase(),
    promptIds: getDailyPrompts(dateKey).map((p) => p.id),
    roundDurationSec: ROUND_DURATION_SEC,
    totalRounds: TOTAL_ROUNDS,
    entries: {},
    updatedAt: Date.now(),
  };
}

// ============================================================================
// Local / BroadcastChannel Implementation
// ============================================================================

const channel =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

const localListeners = new Map<string, Set<(board: DailyBoardState) => void>>();

function readLocalBoard(dateKey: string, groupCode: string): DailyBoardState {
  try {
    const raw = localStorage.getItem(boardStorageKey(dateKey, groupCode));
    if (raw) return JSON.parse(raw) as DailyBoardState;
  } catch {
    // ignore
  }
  return buildEmptyBoard(dateKey, groupCode);
}

function notifyLocalSubscribers(dateKey: string, groupCode: string, board: DailyBoardState) {
  const key = `${dateKey}_${groupCode.toUpperCase()}`;
  localListeners.get(key)?.forEach((cb) => cb(board));
}

function writeLocalBoard(board: DailyBoardState) {
  localStorage.setItem(
    boardStorageKey(board.dateKey, board.groupCode),
    JSON.stringify(board)
  );
  notifyLocalSubscribers(board.dateKey, board.groupCode, board);
  channel?.postMessage({
    type: 'daily_update',
    dateKey: board.dateKey,
    groupCode: board.groupCode,
  });
}

if (channel) {
  channel.onmessage = (ev) => {
    if (
      ev.data?.type === 'daily_update' &&
      typeof ev.data.dateKey === 'string' &&
      typeof ev.data.groupCode === 'string'
    ) {
      const board = readLocalBoard(ev.data.dateKey, ev.data.groupCode);
      notifyLocalSubscribers(ev.data.dateKey, ev.data.groupCode, board);
    }
  };
}

// ============================================================================
// Unified Daily Board API
// ============================================================================

export function subscribeDailyBoard(
  dateKey: string,
  rawGroupCode: string,
  onChange: (board: DailyBoardState) => void
): () => void {
  const groupCode = (rawGroupCode || 'GLOBAL').trim().toUpperCase();

  if (isFirebaseConfigured && db) {
    const docId = `${dateKey}_${groupCode}`;
    const ref = doc(db, 'dailyBoards', docId);
    return onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        onChange(snap.data() as DailyBoardState);
      } else {
        onChange(buildEmptyBoard(dateKey, groupCode));
      }
    });
  }

  const key = `${dateKey}_${groupCode}`;
  if (!localListeners.has(key)) {
    localListeners.set(key, new Set());
  }
  localListeners.get(key)!.add(onChange);
  onChange(readLocalBoard(dateKey, groupCode));

  return () => {
    localListeners.get(key)?.delete(onChange);
  };
}

export async function startOrResumeDailyRun(
  dateKey: string,
  rawGroupCode: string,
  playerName: string,
  avatar: string
): Promise<DailyBoardState> {
  const groupCode = (rawGroupCode || 'GLOBAL').trim().toUpperCase();
  const playerId = getOrCreateClientId();
  saveProfile(playerName, avatar);

  const ensureEntry = (board: DailyBoardState): DailyBoardState => {
    const existing = board.entries[playerId];
    const entry: PlayerDailyEntry = existing
      ? { ...existing, name: playerName.trim(), avatar }
      : {
          id: playerId,
          name: playerName.trim(),
          avatar,
          totalScore: 0,
          status: 'playing',
          startedAt: Date.now(),
          completedAt: null,
          rounds: {},
          bustCount: 0,
        };
    return {
      ...board,
      entries: { ...board.entries, [playerId]: entry },
      updatedAt: Date.now(),
    };
  };

  if (isFirebaseConfigured && db) {
    const docId = `${dateKey}_${groupCode}`;
    const ref = doc(db, 'dailyBoards', docId);
    return runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      const base = snap.exists()
        ? (snap.data() as DailyBoardState)
        : buildEmptyBoard(dateKey, groupCode);
      const updated = ensureEntry(base);
      tx.set(ref, updated);
      return updated;
    });
  }

  const board = readLocalBoard(dateKey, groupCode);
  const updated = ensureEntry(board);
  writeLocalBoard(updated);
  return updated;
}

export async function submitDailyAnswer(
  dateKey: string,
  rawGroupCode: string,
  playerId: string,
  roundIndex: number,
  rawText: string,
  skipped = false,
  promptId?: string,
  preResolvedEntity?: EntityOption | null
): Promise<DailyBoardState> {
  const groupCode = (rawGroupCode || 'GLOBAL').trim().toUpperCase();
  const prompt = promptId
    ? PROMPT_MAP[promptId]
    : PROMPT_MAP[getDailyPrompts(dateKey)[roundIndex]?.id ?? ''];

  // Resolve entity (use pre-resolved if provided, else local fast bank then live Wikidata fallback) BEFORE any transaction
  let resolvedEntity: EntityOption | null = null;
  if (!skipped) {
    if (preResolvedEntity) {
      resolvedEntity = preResolvedEntity;
    } else if (prompt && rawText.trim()) {
      resolvedEntity = matchEntity(rawText, prompt.entities);
      if (!resolvedEntity && prompt.wikidata) {
        resolvedEntity = await resolveAnswerFromWikidata(rawText, prompt.wikidata);
      }
    }
  }

  const applySub = (board: DailyBoardState): DailyBoardState => {
    const entry = board.entries[playerId];
    if (!entry) return board;

    let sub: Submission;
    if (skipped) {
      const alreadySkipped = Object.values(entry.rounds).some(
        (r) => r.status === 'skipped'
      );
      if (alreadySkipped) return board;

      sub = {
        playerId,
        rawText: 'דילוג',
        matchedName: null,
        value: null,
        status: 'skipped',
        points: 200,
        distanceFromBoundary: null,
        submittedAt: Date.now(),
      };
    } else {
      const boardPrompt = PROMPT_MAP[board.promptIds[roundIndex]];
      const finalEntity =
        resolvedEntity ??
        (boardPrompt && rawText.trim()
          ? matchEntity(rawText, boardPrompt.entities)
          : null);
      const evalRes = boardPrompt
        ? evaluateAnswer(boardPrompt, finalEntity)
        : {
            status: 'unknown' as const,
            points: 0,
            distanceFromBoundary: null,
            closenessRatio: 0,
          };

      sub = {
        playerId,
        rawText: rawText.trim(),
        matchedName: finalEntity?.name ?? null,
        value: finalEntity?.value ?? null,
        status: evalRes.status,
        points: evalRes.points,
        distanceFromBoundary: evalRes.distanceFromBoundary,
        submittedAt: Date.now(),
      };
    }

    const nextRounds = { ...entry.rounds, [roundIndex]: sub };
    const allSubs = Object.values(nextRounds);
    const totalScore = allSubs.reduce((acc, s) => acc + s.points, 0);
    const bustCount = allSubs.filter((s) => s.status === 'busted').length;
    const isCompleted = Object.keys(nextRounds).length >= board.totalRounds;

    const updatedEntry: PlayerDailyEntry = {
      ...entry,
      rounds: nextRounds,
      totalScore,
      bustCount,
      status: isCompleted ? 'completed' : 'playing',
      completedAt: isCompleted ? entry.completedAt ?? Date.now() : null,
    };

    return {
      ...board,
      entries: { ...board.entries, [playerId]: updatedEntry },
      updatedAt: Date.now(),
    };
  };

  if (isFirebaseConfigured && db) {
    const docId = `${dateKey}_${groupCode}`;
    const ref = doc(db, 'dailyBoards', docId);
    return runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      const base = snap.exists()
        ? (snap.data() as DailyBoardState)
        : buildEmptyBoard(dateKey, groupCode);
      const updated = applySub(base);
      tx.set(ref, updated);
      return updated;
    });
  }

  const board = readLocalBoard(dateKey, groupCode);
  const updated = applySub(board);
  writeLocalBoard(updated);
  return updated;
}

export async function addDemoDailyFriends(
  dateKey: string,
  rawGroupCode: string
): Promise<void> {
  const groupCode = (rawGroupCode || 'GLOBAL').trim().toUpperCase();
  const board = readLocalBoard(dateKey, groupCode);

  const botProfiles = [
    { name: 'נועה', avatar: '🦊' },
    { name: 'עומר', avatar: '🦉' },
    { name: 'מאיה', avatar: '🐙' },
    { name: 'יובל', avatar: '🦁' },
  ];
  const existingBots = Object.values(board.entries).filter((e) => e.isBot).length;
  const profile = botProfiles[existingBots % botProfiles.length];
  const botId = `demo_${Date.now()}_${existingBots}`;

  const rounds: Record<number, Submission> = {};
  let totalScore = 0;
  let bustCount = 0;

  board.promptIds.forEach((pid, idx) => {
    const prompt = PROMPT_MAP[pid];
    if (!prompt) return;
    const chosen =
      prompt.entities[Math.floor(Math.random() * prompt.entities.length)];
    const evalRes = evaluateAnswer(prompt, chosen);
    totalScore += evalRes.points;
    if (evalRes.status === 'busted') bustCount += 1;

    rounds[idx] = {
      playerId: botId,
      rawText: chosen.name,
      matchedName: chosen.name,
      value: chosen.value,
      status: evalRes.status,
      points: evalRes.points,
      distanceFromBoundary: evalRes.distanceFromBoundary,
      submittedAt: Date.now(),
    };
  });

  const entry: PlayerDailyEntry = {
    id: botId,
    name: `${profile.name} (דמו)`,
    avatar: profile.avatar,
    totalScore,
    status: 'completed',
    startedAt: Date.now() - 120000,
    completedAt: Date.now(),
    isBot: true,
    rounds,
    bustCount,
  };

  writeLocalBoard({
    ...board,
    entries: { ...board.entries, [botId]: entry },
    updatedAt: Date.now(),
  });
}
