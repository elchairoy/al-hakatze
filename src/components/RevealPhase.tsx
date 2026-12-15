import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  SkipForward,
  Trophy,
  ChevronDown,
} from 'lucide-react';
import type { DailyBoardState, PromptItem, Submission } from '../types/game';
import { BADGE_META, computeRoundBadges } from '../utils/scoring';
import { formatHebrewValue } from '../utils/formatHebrew';
import { sound } from '../utils/sound';
import { EdgeMeter } from './EdgeMeter';

interface RevealPhaseProps {
  board: DailyBoardState;
  prompt: PromptItem;
  roundIndex: number;
  currentPlayerId: string;
  onContinue: () => void;
}

export function RevealPhase({
  board,
  prompt,
  roundIndex,
  currentPlayerId,
  onContinue,
}: RevealPhaseProps) {
  const myEntry = board.entries[currentPlayerId];
  const mySub = myEntry?.rounds[roundIndex];
  const hasAnimatedRun = Boolean(
    mySub &&
      mySub.value !== null &&
      (mySub.status === 'valid' || mySub.status === 'busted')
  );

  const [animDone, setAnimDone] = useState(!hasAnimatedRun);
  const outcomeSoundPlayedRef = useRef(false);

  const handleEdgeCross = useCallback(() => {
    if (mySub?.status === 'busted') {
      sound.playEdgeFall();
    }
  }, [mySub?.status]);

  const handleAnimationComplete = useCallback(() => {
    setAnimDone(true);
    if (!mySub || outcomeSoundPlayedRef.current) return;
    outcomeSoundPlayedRef.current = true;

    if (mySub.status === 'valid') {
      if (mySub.points >= 700) {
        sound.playRevealHigh();
      } else {
        sound.playSafeLanding();
      }
    } else if (mySub.status === 'busted') {
      sound.playBust();
    }
  }, [mySub]);

  const participantsWithRound = Object.values(board.entries)
    .filter((e) => Boolean(e.rounds[roundIndex]))
    .sort(
      (a, b) =>
        (b.rounds[roundIndex]?.points ?? 0) - (a.rounds[roundIndex]?.points ?? 0)
    );

  const subsForBadges: Submission[] = participantsWithRound.map(
    (e) => e.rounds[roundIndex]
  );
  const badgesMap = computeRoundBadges(subsForBadges);
  const isLastRound = roundIndex >= board.totalRounds - 1;

  return (
    <div className="flex-1 px-4 py-4 max-w-lg lg:max-w-6xl mx-auto w-full overflow-y-auto">
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)] lg:gap-6 lg:items-start">
        {/* Primary Column: Hero Cliff Animation, Continue CTA & Fun Fact */}
        <div className="flex flex-col gap-3.5 min-w-0">
          <EdgeMeter
            prompt={prompt}
            entries={board.entries}
            roundIndex={roundIndex}
            currentPlayerId={currentPlayerId}
            onEdgeCross={handleEdgeCross}
            onAnimationComplete={handleAnimationComplete}
          />

          <button
            type="button"
            onClick={onContinue}
            className="w-full min-h-14 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-cyan-500 to-emerald-500 text-slate-950 font-black text-lg shadow-lg active:scale-[0.98] transition cursor-pointer"
          >
            <span>
              {isLastRound ? 'לטבלת המובילים של היום' : `לסיבוב ${roundIndex + 2}`}
            </span>
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3.5 flex gap-2.5 items-start">
            <Lightbulb className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-amber-100 leading-relaxed">
              {prompt.funFact}
            </p>
          </div>

          <div className="lg:hidden flex items-center justify-center gap-1.5 pt-1 text-xs font-bold text-slate-400">
            <ChevronDown className="h-4 w-4 animate-bounce" />
            <span>גללו למטה לדירוג הסיבוב</span>
          </div>
        </div>

        {/* Ranking Column: Below on mobile, sticky side panel on laptop/desktop */}
        <div className="flex flex-col gap-2.5 lg:sticky lg:top-0">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-black text-white">דירוג הסיבוב</h2>
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
              {participantsWithRound.length} שחקנים
            </span>
          </div>

          <motion.div
            initial={hasAnimatedRun ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: animDone ? 1 : 0, y: animDone ? 0 : 10 }}
            transition={{ duration: 0.3 }}
            className="space-y-2 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto lg:pe-1"
          >
        {participantsWithRound.map((player, idx) => {
          const sub = player.rounds[roundIndex];
          const badges = badgesMap[player.id] ?? [];
          const isValid = sub?.status === 'valid';
          const isSkipped = sub?.status === 'skipped';
          const isBusted = sub?.status === 'busted';
          const isMe = player.id === currentPlayerId;

          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.08 + idx * 0.06 }}
              className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
                isValid
                  ? isMe
                    ? 'bg-emerald-500/20 border-emerald-400/60'
                    : 'bg-emerald-500/10 border-emerald-500/30'
                  : isSkipped
                    ? isMe
                      ? 'bg-amber-500/20 border-amber-400/60'
                      : 'bg-amber-500/10 border-amber-500/30'
                    : isMe
                      ? 'bg-rose-500/20 border-rose-400/60'
                      : 'bg-rose-500/10 border-rose-500/30'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-2xl shrink-0">{player.avatar}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-sm text-white truncate">
                      {player.name} {isMe && '(אתם)'}
                    </span>
                    {badges.map((b) => (
                      <span
                        key={b}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${BADGE_META[b].colorClass}`}
                      >
                        {BADGE_META[b].emoji} {BADGE_META[b].label}
                      </span>
                    ))}
                  </div>

                  <div className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5 flex-wrap">
                    {sub?.matchedName ? (
                      <>
                        <span className="font-semibold text-white">
                          {sub.matchedName}
                        </span>
                        <span className="text-slate-400">
                          ({formatHebrewValue(sub.value!, prompt.unit)})
                        </span>
                      </>
                    ) : isSkipped ? (
                      <span className="text-amber-300 font-semibold">
                        דילג על השאלה
                      </span>
                    ) : (
                      <span className="text-rose-300">
                        {sub?.rawText
                          ? `"${sub.rawText}" — לא נמצא במאגר`
                          : 'לא הוזנה תשובה בזמן'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-left shrink-0">
                {isValid ? (
                  <div className="flex items-center gap-1 text-emerald-300 font-black text-base">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>+{sub.points}</span>
                  </div>
                ) : isSkipped ? (
                  <div className="flex items-center gap-1 text-amber-300 font-black text-base">
                    <SkipForward className="h-4 w-4" />
                    <span>+{sub.points}</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-end">
                    <span className="flex items-center gap-1 text-rose-400 font-black text-sm">
                      <AlertTriangle className="h-3.5 w-3.5" />0 נק׳
                    </span>
                    {isBusted && (
                      <span className="text-[10px] font-bold text-rose-300">
                        עבר את הגבול!
                      </span>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
