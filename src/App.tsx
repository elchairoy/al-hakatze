import { useCallback, useEffect, useState } from 'react';
import {
  getDailyDayNumber,
  getTodayDateKey,
  PROMPT_MAP,
} from './data/prompts';
import {
  addDemoDailyFriends,
  getOrCreateClientId,
  getStoredProfile,
  ROUND_DURATION_SEC,
  startOrResumeDailyRun,
  submitDailyAnswer,
  subscribeDailyBoard,
} from './services/dailyService';
import type { DailyBoardState, EntityOption, LocalPlayPhase } from './types/game';
import { sound } from './utils/sound';
import { HeaderBar } from './components/HeaderBar';
import { HomeScreen } from './components/HomeScreen';
import { QuestionPhase } from './components/QuestionPhase';
import { RevealPhase } from './components/RevealPhase';
import { PodiumScreen } from './components/PodiumScreen';

function getInitialGroupCode(): string {
  const params = new URLSearchParams(window.location.search);
  const groupParam = params.get('group') ?? params.get('room');
  if (groupParam) {
    const clean = groupParam.trim().toUpperCase().slice(0, 4);
    if (clean.length === 4) {
      localStorage.setItem('al_hakatze_group', clean);
      return clean;
    }
  }
  return localStorage.getItem('al_hakatze_group') ?? 'GLOBAL';
}

export function App() {
  const [clientId] = useState(() => getOrCreateClientId());
  const [dateKey] = useState(() => getTodayDateKey());
  const [dayNumber] = useState(() => getDailyDayNumber(getTodayDateKey()));
  const [groupCode, setGroupCode] = useState(() => getInitialGroupCode());
  const [storedProfile] = useState(() => getStoredProfile());

  const [board, setBoard] = useState<DailyBoardState | null>(null);
  const [phase, setPhase] = useState<LocalPlayPhase>('home');
  const [roundIndex, setRoundIndex] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const unsub = subscribeDailyBoard(dateKey, groupCode, (nextBoard) => {
      setBoard(nextBoard);
    });
    return () => unsub();
  }, [dateKey, groupCode]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
  };

  const handleChangeGroup = (code: string) => {
    const normalized = code.trim().toUpperCase() || 'GLOBAL';
    localStorage.setItem('al_hakatze_group', normalized);
    setGroupCode(normalized);
  };

  const handleStartDaily = async (name: string, avatar: string) => {
    const updatedBoard = await startOrResumeDailyRun(
      dateKey,
      groupCode,
      name,
      avatar
    );
    setBoard(updatedBoard);
    const myEntry = updatedBoard.entries[clientId];
    let nextRound = -1;
    for (let i = 0; i < updatedBoard.totalRounds; i++) {
      if (!myEntry?.rounds[i]) {
        nextRound = i;
        break;
      }
    }
    if (nextRound === -1) {
      setPhase('leaderboard');
      return;
    }
    setRoundIndex(nextRound);
    setPhase('question');
  };

  const handleSubmitAnswer = useCallback(
    async (text: string, resolvedEntity?: EntityOption | null) => {
      if (!board) return;
      const updated = await submitDailyAnswer(
        dateKey,
        groupCode,
        clientId,
        roundIndex,
        text,
        false,
        board.promptIds[roundIndex],
        resolvedEntity
      );
      setBoard(updated);
      setPhase('reveal');
    },
    [board, dateKey, groupCode, clientId, roundIndex]
  );

  const hasUsedSkip = Boolean(
    board &&
      Object.values(board.entries[clientId]?.rounds ?? {}).some(
        (r) => r.status === 'skipped'
      )
  );

  const handleSkipRound = useCallback(async () => {
    if (!board || hasUsedSkip) return;
    const updated = await submitDailyAnswer(
      dateKey,
      groupCode,
      clientId,
      roundIndex,
      '',
      true,
      board.promptIds[roundIndex]
    );
    setBoard(updated);
    if (updated.entries[clientId]?.rounds[roundIndex]) {
      setPhase('reveal');
    }
  }, [board, hasUsedSkip, dateKey, groupCode, clientId, roundIndex]);

  const handleContinueFromReveal = () => {
    if (!board) return;
    if (roundIndex >= board.totalRounds - 1) {
      setPhase('leaderboard');
    } else {
      setRoundIndex((prev) => prev + 1);
      setPhase('question');
    }
  };

  const currentPrompt = board ? PROMPT_MAP[board.promptIds[roundIndex]] : null;

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#090d1a] bg-[radial-gradient(ellipse_at_top,_rgba(34,211,238,0.12),_transparent_55%)] text-slate-100 overflow-hidden">
      <HeaderBar
        dayNumber={dayNumber}
        groupCode={groupCode}
        phase={phase}
        roundIndex={roundIndex}
        totalRounds={board?.totalRounds ?? 7}
        muted={muted}
        onToggleMute={handleToggleMute}
        onGoHome={() => setPhase('home')}
      />

      <main className="flex-1 flex flex-col overflow-y-auto">
        {!board || phase === 'home' ? (
          board && (
            <HomeScreen
              dayNumber={dayNumber}
              dateKey={dateKey}
              board={board}
              currentPlayerId={clientId}
              groupCode={groupCode}
              initialName={storedProfile.name}
              initialAvatar={storedProfile.avatar}
              onChangeGroup={handleChangeGroup}
              onStartDaily={handleStartDaily}
              onViewLeaderboard={() => setPhase('leaderboard')}
            />
          )
        ) : phase === 'question' && currentPrompt ? (
          <QuestionPhase
            key={`${board.dateKey}-${roundIndex}`}
            prompt={currentPrompt}
            roundDurationSec={ROUND_DURATION_SEC}
            roundIndex={roundIndex}
            onSubmitAnswer={handleSubmitAnswer}
            onSkip={handleSkipRound}
            canSkip={!hasUsedSkip}
          />
        ) : phase === 'reveal' && currentPrompt ? (
          <RevealPhase
            board={board}
            prompt={currentPrompt}
            roundIndex={roundIndex}
            currentPlayerId={clientId}
            onContinue={handleContinueFromReveal}
          />
        ) : (
          <PodiumScreen
            dayNumber={dayNumber}
            board={board}
            currentPlayerId={clientId}
            onAddDemoFriend={() => addDemoDailyFriends(dateKey, groupCode)}
          />
        )}
      </main>
    </div>
  );
}

export default App;
