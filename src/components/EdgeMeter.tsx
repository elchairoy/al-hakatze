import { motion } from 'framer-motion';
import type { PlayerDailyEntry, PromptItem, Submission } from '../types/game';
import { formatHebrewValue } from '../utils/formatHebrew';

interface EdgeMeterProps {
  prompt: PromptItem;
  entries: Record<string, PlayerDailyEntry>;
  roundIndex: number;
}

export function EdgeMeter({ prompt, entries, roundIndex }: EdgeMeterProps) {
  const { minDisplay, maxDisplay, boundaryValue, direction, boundaryLabel, unit } = prompt;
  const span = Math.max(maxDisplay - minDisplay, 1);

  const toPercent = (val: number) => {
    const clamped = Math.max(minDisplay, Math.min(maxDisplay, val));
    return ((clamped - minDisplay) / span) * 100;
  };

  const boundaryPct = toPercent(boundaryValue);

  const plotted: Array<{
    sub: Submission;
    player: PlayerDailyEntry;
    pct: number;
  }> = [];

  for (const player of Object.values(entries)) {
    const sub = player.rounds[roundIndex];
    if (sub && sub.value !== null) {
      plotted.push({
        sub,
        player,
        pct: toPercent(sub.value),
      });
    }
  }

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-white/15 p-4 shadow-xl">
      <div className="flex items-center justify-between text-xs font-bold mb-3">
        <span className="text-slate-400">מד הקצה (תוצאות היום)</span>
        <span className="text-rose-400">
          קו הגבול: {boundaryLabel} ({formatHebrewValue(boundaryValue, unit)})
        </span>
      </div>

      <div dir="ltr" className="relative pt-10 pb-6 px-2">
        <div className="relative h-4 w-full rounded-full bg-slate-800 overflow-hidden border border-white/10">
          {direction === 'below' ? (
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-sky-500/40 via-emerald-500/60 to-amber-400/80"
              style={{ width: `${boundaryPct}%` }}
            />
          ) : (
            <div
              className="absolute inset-y-0 right-0 bg-gradient-to-l from-sky-500/40 via-emerald-500/60 to-amber-400/80"
              style={{ width: `${100 - boundaryPct}%` }}
            />
          )}

          {direction === 'below' ? (
            <div
              className="absolute inset-y-0 right-0 bg-rose-500/25"
              style={{ width: `${100 - boundaryPct}%` }}
            />
          ) : (
            <div
              className="absolute inset-y-0 left-0 bg-rose-500/25"
              style={{ width: `${boundaryPct}%` }}
            />
          )}
        </div>

        <motion.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.4 }}
          style={{ left: `${boundaryPct}%` }}
          className="absolute top-6 bottom-3 w-0.5 -translate-x-1/2 bg-rose-500 shadow-[0_0_12px_#f43f5e] z-10"
        >
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-black text-rose-300 border border-rose-500/40">
            {boundaryValue}
          </span>
        </motion.div>

        {plotted.map(({ sub, player, pct }, idx) => {
          const isValid = sub.status === 'valid';
          const staggerOffset = (idx % 2) * 14;
          return (
            <motion.div
              key={player.id}
              initial={{ left: '50%', opacity: 0, scale: 0.5 }}
              animate={{ left: `${pct}%`, opacity: 1, scale: 1 }}
              transition={{
                type: 'spring',
                stiffness: 180,
                damping: 18,
                delay: 0.12 + idx * 0.08,
              }}
              style={{ top: `${4 + staggerOffset}px` }}
              className="absolute -translate-x-1/2 flex flex-col items-center z-20"
            >
              <div
                className={`flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-black shadow-lg border ${
                  isValid
                    ? 'bg-emerald-950/95 border-emerald-400 text-emerald-200'
                    : 'bg-rose-950/95 border-rose-500 text-rose-200'
                }`}
              >
                <span>{player.avatar}</span>
                <span className="text-[10px]">{sub.value}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
