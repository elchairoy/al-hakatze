import { Volume2, VolumeX, Wifi, HardDrive, Home } from 'lucide-react';
import { isFirebaseConfigured } from '../config/firebase';
import type { LocalPlayPhase } from '../types/game';

interface HeaderBarProps {
  dayNumber: number;
  groupCode: string;
  phase: LocalPlayPhase;
  roundIndex: number;
  totalRounds: number;
  muted: boolean;
  onToggleMute: () => void;
  onGoHome?: () => void;
}

export function HeaderBar({
  dayNumber,
  groupCode,
  phase,
  roundIndex,
  totalRounds,
  muted,
  onToggleMute,
  onGoHome,
}: HeaderBarProps) {
  const showRound = phase === 'question' || phase === 'reveal';

  return (
    <header className="w-full shrink-0 border-b border-white/10 bg-slate-950/80 backdrop-blur-md px-3 py-2.5">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg font-black tracking-tight bg-gradient-to-l from-cyan-400 via-emerald-300 to-amber-300 bg-clip-text text-transparent">
            על הקשקש
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-cyan-300 border border-cyan-500/30">
            #{dayNumber}
          </span>
          {groupCode !== 'GLOBAL' && (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-300 border border-amber-500/30">
              ליגה {groupCode}
            </span>
          )}
          {showRound && (
            <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-xs font-bold text-violet-200 border border-violet-500/30">
              {roundIndex + 1}/{totalRounds}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span
            title={
              isFirebaseConfigured
                ? 'מחובר ל-Firebase (סנכרון אונליין)'
                : 'מצב מקומי (ללא Firebase)'
            }
            className={`flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium border ${
              isFirebaseConfigured
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
            }`}
          >
            {isFirebaseConfigured ? (
              <>
                <Wifi className="h-3 w-3" />
                <span className="hidden sm:inline">אונליין</span>
              </>
            ) : (
              <>
                <HardDrive className="h-3 w-3" />
                <span className="hidden sm:inline">מקומי</span>
              </>
            )}
          </span>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'הפעל צלילים' : 'השתק צלילים'}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 transition text-slate-200 border border-white/10"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-rose-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-cyan-300" />
            )}
          </button>

          {phase !== 'home' && onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              aria-label="חזרה למסך הבית"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 active:scale-95 transition text-slate-300 border border-white/10"
            >
              <Home className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
