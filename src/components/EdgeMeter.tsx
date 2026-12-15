import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import type { PlayerDailyEntry, PromptItem } from '../types/game';
import { formatHebrewValue } from '../utils/formatHebrew';
import {
  CLIFF_EDGE_ABOVE,
  CLIFF_EDGE_BELOW,
  CLIFF_GROUND_Y,
  computeCliffRunConfig,
  computeStaticMarkerPosition,
  formatRollingValue,
  sampleCliffFrame,
} from '../utils/cliffAnimation';

interface EdgeMeterProps {
  prompt: PromptItem;
  entries: Record<string, PlayerDailyEntry>;
  roundIndex: number;
  currentPlayerId: string;
  onEdgeCross?: () => void;
  onAnimationComplete?: () => void;
}

interface DustPuff {
  id: number;
  xPct: number;
  yPct: number;
  size: number;
  dirSign: 1 | -1;
}

const STARS = [
  { cx: 12, cy: 14, r: 0.45, o: 0.45 },
  { cx: 26, cy: 8, r: 0.35, o: 0.35 },
  { cx: 44, cy: 19, r: 0.5, o: 0.5 },
  { cx: 61, cy: 10, r: 0.35, o: 0.3 },
  { cx: 79, cy: 16, r: 0.45, o: 0.45 },
  { cx: 90, cy: 9, r: 0.4, o: 0.4 },
  { cx: 18, cy: 31, r: 0.3, o: 0.25 },
  { cx: 84, cy: 28, r: 0.35, o: 0.3 },
];

export function EdgeMeter({
  prompt,
  entries,
  roundIndex,
  currentPlayerId,
  onEdgeCross,
  onAnimationComplete,
}: EdgeMeterProps) {
  const { boundaryValue, direction, boundaryLabel, unit } = prompt;
  const isBelow = direction === 'below';
  const cliffX = isBelow ? CLIFF_EDGE_BELOW : CLIFF_EDGE_ABOVE;

  const myPlayer = entries[currentPlayerId];
  const mySub = myPlayer?.rounds[roundIndex];
  const hasAnimatedRun = Boolean(
    mySub &&
      mySub.value !== null &&
      (mySub.status === 'valid' || mySub.status === 'busted')
  );

  const runConfig = useMemo(() => {
    if (!hasAnimatedRun || !mySub || mySub.value === null) return null;
    if (mySub.status !== 'valid' && mySub.status !== 'busted') return null;
    return computeCliffRunConfig(prompt, mySub.value, mySub.status);
  }, [hasAnimatedRun, mySub, prompt]);

  const [animDone, setAnimDone] = useState(!hasAnimatedRun);
  const [replayNonce, setReplayNonce] = useState(0);
  const [dustPuffs, setDustPuffs] = useState<DustPuff[]>([]);
  const [showImpactBurst, setShowImpactBurst] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const runnerRef = useRef<HTMLDivElement | null>(null);
  const emojiSpriteRef = useRef<HTMLDivElement | null>(null);
  const valuePillRef = useRef<HTMLSpanElement | null>(null);

  const onEdgeCrossRef = useRef(onEdgeCross);
  const onAnimationCompleteRef = useRef(onAnimationComplete);
  useEffect(() => {
    onEdgeCrossRef.current = onEdgeCross;
    onAnimationCompleteRef.current = onAnimationComplete;
  }, [onEdgeCross, onAnimationComplete]);

  const applyFrameToDom = useCallback(
    (progress: number) => {
      if (!runConfig) return null;
      const frame = sampleCliffFrame(runConfig, progress);

      if (runnerRef.current) {
        runnerRef.current.style.left = `${frame.xPct}%`;
        runnerRef.current.style.top = `${frame.yPct}%`;
      }
      if (emojiSpriteRef.current) {
        emojiSpriteRef.current.style.transform = `rotate(${frame.rotateDeg.toFixed(1)}deg) scale(${frame.scaleX.toFixed(3)}, ${frame.scaleY.toFixed(3)})`;
      }
      if (valuePillRef.current) {
        valuePillRef.current.textContent = formatRollingValue(
          frame.displayValue,
          runConfig.targetValue
        );
      }
      if (stageRef.current) {
        if (frame.impactIntensity > 0.01) {
          const jx = Math.sin(progress * 180) * frame.impactIntensity * 4;
          const jy = Math.cos(progress * 210) * frame.impactIntensity * 3;
          stageRef.current.style.transform = `translate(${jx.toFixed(1)}px, ${jy.toFixed(1)}px)`;
        } else {
          stageRef.current.style.transform = '';
        }
      }
      return frame;
    },
    [runConfig]
  );

  useEffect(() => {
    if (!runConfig) {
      onAnimationCompleteRef.current?.();
      return;
    }

    const stageEl = stageRef.current;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      applyFrameToDom(1);
      const id = requestAnimationFrame(() => {
        setAnimDone(true);
        onAnimationCompleteRef.current?.();
      });
      return () => cancelAnimationFrame(id);
    }

    applyFrameToDom(0);

    let rafId = 0;
    let startTs: number | null = null;
    let edgeCrossFired = false;
    let impactFired = false;
    let lastDustTs = 0;
    let dustCounter = 0;

    const step = (ts: number) => {
      if (startTs === null) {
        startTs = ts;
        setAnimDone(false);
        setDustPuffs([]);
        setShowImpactBurst(false);
      }
      const elapsed = ts - startTs;
      const progress = Math.min(1, elapsed / runConfig.durationMs);
      const frame = applyFrameToDom(progress);

      if (frame) {
        if (frame.crossedEdge && !edgeCrossFired) {
          edgeCrossFired = true;
          onEdgeCrossRef.current?.();
        }

        if (frame.isBraking && ts - lastDustTs > 75) {
          lastDustTs = ts;
          dustCounter += 1;
          const puff: DustPuff = {
            id: dustCounter,
            xPct: frame.xPct - runConfig.directionSign * 1.6,
            yPct: CLIFF_GROUND_Y - 0.5,
            size: 6 + (dustCounter % 3) * 3,
            dirSign: runConfig.directionSign,
          };
          setDustPuffs((prev) => [...prev.slice(-5), puff]);
        }

        if (frame.phase === 'impact' && !impactFired) {
          impactFired = true;
          setShowImpactBurst(true);
        }
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setAnimDone(true);
        onAnimationCompleteRef.current?.();
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      if (stageEl) {
        stageEl.style.transform = '';
      }
    };
  }, [runConfig, replayNonce, applyFrameToDom]);

  const otherMarkers = useMemo(() => {
    const list: Array<{
      player: PlayerDailyEntry;
      value: number;
      xPct: number;
      yPct: number;
      isValid: boolean;
    }> = [];

    for (const player of Object.values(entries)) {
      if (player.id === currentPlayerId) continue;
      const sub = player.rounds[roundIndex];
      if (!sub || sub.value === null) continue;
      const pos = computeStaticMarkerPosition(prompt, sub);
      if (pos) {
        list.push({
          player,
          value: sub.value,
          xPct: pos.xPct,
          yPct: pos.yPct,
          isValid: pos.isValid,
        });
      }
    }
    return list;
  }, [entries, currentPlayerId, roundIndex, prompt]);

  const isMyValid = mySub?.status === 'valid';
  const isMyBusted = mySub?.status === 'busted';
  const isCloseCall = Boolean(runConfig?.isCloseCall);

  const settleCallout = !animDone
    ? null
    : isMyBusted
      ? '💥 נפלת מהצוק!'
      : isCloseCall
        ? '🔥 על הקשקש!'
        : isMyValid
          ? '✓ בטוח!'
          : null;

  return (
    <div className="rounded-3xl bg-slate-900/95 border border-white/15 p-4 sm:p-5 shadow-xl">
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-slate-300 truncate">
            {isBelow
              ? 'צוק מימין — קרוב בלי לעבור!'
              : 'צוק משמאל — קרוב בלי לרדת מתחת!'}
          </span>
          {hasAnimatedRun && animDone && (
            <button
              type="button"
              onClick={() => setReplayNonce((n) => n + 1)}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/15 px-2 py-0.5 text-[10px] font-bold text-slate-200 transition cursor-pointer shrink-0"
              title="הפעל אנימציה שוב"
            >
              <RotateCcw className="h-3 w-3" />
              <span>שוב</span>
            </button>
          )}
        </div>
        <span className="text-rose-400 shrink-0">
          קו הקצה: {boundaryLabel} ({formatHebrewValue(boundaryValue, unit)})
        </span>
      </div>

      <div
        ref={stageRef}
        dir="ltr"
        className="relative h-[52dvh] min-h-[300px] max-h-[460px] sm:h-[360px] lg:h-[440px] w-full rounded-2xl overflow-hidden border border-white/10 bg-slate-950 select-none"
      >
        {/* Sky, Abyss & Cliff Terrain SVG */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`sky-${roundIndex}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#081024" />
              <stop offset="65%" stopColor="#101b36" />
              <stop offset="100%" stopColor="#090d1a" />
            </linearGradient>

            <linearGradient id={`abyss-${roundIndex}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" stopOpacity="0" />
              <stop offset="60%" stopColor="#4c0519" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#881337" stopOpacity="0.65" />
            </linearGradient>

            <linearGradient
              id={`plateau-${roundIndex}`}
              x1={isBelow ? '0' : '1'}
              y1="0"
              x2={isBelow ? '1' : '0'}
              y2="0"
            >
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="72%" stopColor="#263449" />
              <stop offset="100%" stopColor="#3b2638" />
            </linearGradient>

            <linearGradient
              id={`lip-${roundIndex}`}
              x1={isBelow ? '0' : '1'}
              y1="0"
              x2={isBelow ? '1' : '0'}
              y2="0"
            >
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="55%" stopColor="#10b981" />
              <stop offset="85%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#f43f5e" />
            </linearGradient>
          </defs>

          {/* Night sky */}
          <rect x="0" y="0" width="100" height="100" fill={`url(#sky-${roundIndex})`} />

          {/* Stars */}
          {STARS.map((s, idx) => (
            <circle
              key={idx}
              cx={s.cx}
              cy={s.cy}
              r={s.r}
              fill="#e2e8f0"
              opacity={s.o}
            />
          ))}

          {/* Abyss danger glow */}
          <rect
            x={isBelow ? cliffX : 0}
            y={CLIFF_GROUND_Y}
            width={isBelow ? 100 - cliffX : cliffX}
            height={100 - CLIFF_GROUND_Y}
            fill={`url(#abyss-${roundIndex})`}
          />

          {/* Abyss depth floor line */}
          <line
            x1={isBelow ? cliffX : 0}
            y1="91"
            x2={isBelow ? 100 : cliffX}
            y2="91"
            stroke="#fb7185"
            strokeOpacity="0.28"
            strokeWidth="0.6"
            strokeDasharray="2 2"
          />

          {/* Cliff plateau polygon */}
          {isBelow ? (
            <>
              <polygon
                points={`0,${CLIFF_GROUND_Y} ${cliffX},${CLIFF_GROUND_Y} ${cliffX - 1.2},63 ${cliffX + 0.8},74 ${cliffX - 2},86 ${cliffX - 0.5},100 0,100`}
                fill={`url(#plateau-${roundIndex})`}
              />
              <polygon
                points={`0,72 ${cliffX - 5},72 ${cliffX - 2.5},84 ${cliffX - 0.5},100 0,100`}
                fill="#0f172a"
                opacity="0.55"
              />
              <rect
                x="0"
                y={CLIFF_GROUND_Y}
                width={cliffX}
                height="2.8"
                fill={`url(#lip-${roundIndex})`}
              />
            </>
          ) : (
            <>
              <polygon
                points={`${cliffX},${CLIFF_GROUND_Y} 100,${CLIFF_GROUND_Y} 100,100 ${cliffX + 0.5},100 ${cliffX + 2},86 ${cliffX - 0.8},74 ${cliffX + 1.2},63`}
                fill={`url(#plateau-${roundIndex})`}
              />
              <polygon
                points={`${cliffX + 5},72 100,72 100,100 ${cliffX + 0.5},100 ${cliffX + 2.5},84`}
                fill="#0f172a"
                opacity="0.55"
              />
              <rect
                x={cliffX}
                y={CLIFF_GROUND_Y}
                width={100 - cliffX}
                height="2.8"
                fill={`url(#lip-${roundIndex})`}
              />
            </>
          )}

          {/* Cliff edge vertical laser/warning line */}
          <line
            x1={cliffX}
            y1="14"
            x2={cliffX}
            y2="94"
            stroke="#f43f5e"
            strokeWidth="0.7"
            strokeDasharray="2 1.8"
            opacity="0.8"
          />
        </svg>

        {/* Boundary badge at cliff edge */}
        <div
          style={{ left: `${cliffX}%`, top: '6%' }}
          className="absolute -translate-x-1/2 z-10 flex flex-col items-center pointer-events-none"
        >
          <span className="whitespace-nowrap rounded-lg bg-rose-500/25 border border-rose-400/60 px-2.5 py-0.5 text-xs sm:text-sm font-black text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.45)] backdrop-blur-xs">
            {formatRollingValue(boundaryValue, boundaryValue)}
          </span>
          <span className="text-[10px] sm:text-xs font-bold text-rose-300/90 mt-0.5 whitespace-nowrap">
            {boundaryLabel}
          </span>
        </div>

        {/* Subtle directional chevrons on cliff rock */}
        <div
          style={{
            left: isBelow ? `${cliffX - 18}%` : `${cliffX + 18}%`,
            top: '68%',
          }}
          className="absolute -translate-x-1/2 text-slate-400/35 text-sm sm:text-base font-black tracking-widest pointer-events-none"
        >
          {isBelow ? '› › ›' : '‹ ‹ ‹'}
        </div>

        {/* Skid dust puffs */}
        {dustPuffs.map((puff) => (
          <motion.span
            key={puff.id}
            initial={{ opacity: 0.85, scale: 0.5, x: 0, y: 0 }}
            animate={{
              opacity: 0,
              scale: 1.7,
              x: -puff.dirSign * 14,
              y: -8,
            }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            style={{
              left: `${puff.xPct}%`,
              top: `${puff.yPct}%`,
              width: `${puff.size}px`,
              height: `${puff.size}px`,
            }}
            className="absolute -translate-x-1/2 -translate-y-full rounded-full bg-slate-200/70 blur-[1px] pointer-events-none z-20"
          />
        ))}

        {/* Impact burst at abyss floor */}
        {showImpactBurst && runConfig && (
          <motion.div
            initial={{ opacity: 1, scale: 0.4 }}
            animate={{ opacity: 0, scale: 2.1 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            style={{
              left: `${runConfig.targetX}%`,
              top: `${runConfig.bottomY - 2}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl sm:text-5xl pointer-events-none z-20"
          >
            💥
          </motion.div>
        )}

        {/* Other players' markers (revealed after main run completes) */}
        {animDone &&
          otherMarkers.map((m, idx) => {
            const stagger = (idx % 2) * 10;
            return (
              <motion.div
                key={m.player.id}
                initial={{ opacity: 0, scale: 0.4, y: -6 }}
                animate={{ opacity: 0.92, scale: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 240,
                  damping: 18,
                  delay: 0.06 + idx * 0.07,
                }}
                style={{
                  left: `${m.xPct}%`,
                  top: `${m.yPct - stagger * 0.25}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center z-20 pointer-events-none"
              >
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] sm:text-xs font-black border mb-0.5 shadow ${
                    m.isValid
                      ? 'bg-emerald-950/90 border-emerald-400/70 text-emerald-200'
                      : 'bg-rose-950/90 border-rose-500/70 text-rose-200'
                  }`}
                >
                  {formatRollingValue(m.value, boundaryValue)}
                </span>
                <span className="text-lg sm:text-2xl leading-none drop-shadow">
                  {m.player.avatar}
                </span>
              </motion.div>
            );
          })}

        {/* Current player's animated emoji + live rolling counter */}
        {hasAnimatedRun && myPlayer && runConfig ? (
          <div
            ref={runnerRef}
            style={{
              left: `${runConfig.startX}%`,
              top: `${runConfig.groundY}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center z-30 pointer-events-none will-change-[left,top]"
          >
            {settleCallout && (
              <motion.span
                initial={{ opacity: 0, y: 4, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                dir="rtl"
                className={`mb-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs sm:text-sm font-black shadow-lg ${
                  isMyBusted
                    ? 'bg-rose-500 text-white'
                    : isCloseCall
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-emerald-400 text-slate-950'
                }`}
              >
                {settleCallout}
              </motion.span>
            )}

            <span
              ref={valuePillRef}
              className={`mb-1 rounded-full px-2.5 py-0.5 text-xs sm:text-sm font-black border shadow-md tabular-nums transition-colors duration-200 ${
                !animDone
                  ? 'bg-slate-900/95 border-cyan-400/70 text-cyan-200'
                  : isMyBusted
                    ? 'bg-rose-950/95 border-rose-400 text-rose-200'
                    : isCloseCall
                      ? 'bg-amber-950/95 border-amber-400 text-amber-200'
                      : 'bg-emerald-950/95 border-emerald-400 text-emerald-200'
              }`}
            >
              {formatRollingValue(runConfig.startValue, runConfig.targetValue)}
            </span>

            <div
              ref={emojiSpriteRef}
              className="text-4xl sm:text-5xl lg:text-6xl leading-none origin-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] will-change-transform"
            >
              {myPlayer.avatar}
            </div>
          </div>
        ) : (
          myPlayer && (
            <div
              dir="rtl"
              style={{
                left: isBelow ? '35%' : '65%',
                top: `${CLIFF_GROUND_Y - 4}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center z-30 pointer-events-none"
            >
              <span className="rounded-full bg-slate-800/90 border border-white/20 px-2.5 py-0.5 text-[11px] font-bold text-slate-300 mb-1">
                {mySub?.status === 'skipped' ? 'דילגת על הסיבוב' : 'לא הוזנה תשובה'}
              </span>
              <span className="text-2xl opacity-75">{myPlayer.avatar}</span>
            </div>
          )
        )}
      </div>
    </div>
  );
}
