import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Lightbulb, AlertTriangle, CheckCircle2, SkipForward } from 'lucide-react';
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

  useEffect(() => {
    if (!mySub) return;
    if (mySub.status === 'valid' && mySub.points >= 700) {
      sound.playRevealHigh();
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
    <div className="flex flex-1 flex-col justify-between px-4 py-3 max-w-lg mx-auto w-full gap-3 overflow-y-auto">
      <EdgeMeter
        prompt={prompt}
        entries={board.entries}
        roundIndex={roundIndex}
      />

      <div className="space-y-2">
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
                        דילג על השאלה (חצי ניקוד)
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
                    <span>+500</span>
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
      </div>

      <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3.5 flex gap-2.5 items-start">
        <Lightbulb className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-100 leading-relaxed">
          {prompt.funFact}
        </p>
      </div>

      <div className="pt-1 pb-2 shrink-0">
        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-14 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-cyan-500 to-emerald-500 text-slate-950 font-black text-lg shadow-lg active:scale-[0.98] transition"
        >
          <span>{isLastRound ? 'לטבלת המובילים של היום' : `לסיבוב ${roundIndex + 2}`}</span>
          <ArrowLeft className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
