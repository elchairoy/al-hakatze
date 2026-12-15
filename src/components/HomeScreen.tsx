import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  HelpCircle,
  X,
  Target,
  Flame,
  Trophy,
  Users,
  Calendar,
} from 'lucide-react';
import type { DailyBoardState } from '../types/game';
import { generateGroupCode } from '../services/dailyService';

const AVATARS = ['🦊', '🦉', '🐙', '🦁', '🐼', '🐸', '🦄', '🐝', '🦈', '🐧', '🦖', '🚀'];

interface HomeScreenProps {
  dayNumber: number;
  dateKey: string;
  board: DailyBoardState;
  currentPlayerId: string;
  groupCode: string;
  initialName: string;
  initialAvatar: string;
  onChangeGroup: (code: string) => void;
  onStartDaily: (name: string, avatar: string) => void;
  onViewLeaderboard: () => void;
}

export function HomeScreen({
  dayNumber,
  dateKey,
  board,
  currentPlayerId,
  groupCode,
  initialName,
  initialAvatar,
  onChangeGroup,
  onStartDaily,
  onViewLeaderboard,
}: HomeScreenProps) {
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState(initialAvatar);
  const [showRules, setShowRules] = useState(false);
  const [showLeagueModal, setShowLeagueModal] = useState(false);
  const [leagueInput, setLeagueInput] = useState(
    groupCode === 'GLOBAL' ? '' : groupCode
  );

  const myEntry = board.entries[currentPlayerId];
  const completedCount = myEntry ? Object.keys(myEntry.rounds).length : 0;
  const isCompleted = myEntry?.status === 'completed';
  const totalPlayersToday = Object.keys(board.entries).length;

  const handlePlaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onStartDaily(name.trim(), avatar);
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-between px-4 py-4 max-w-lg mx-auto w-full gap-3 overflow-y-auto">
      {/* Top Bar: Date + League + Rules */}
      <div className="w-full flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowLeagueModal(true)}
          className="flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-2 text-xs font-bold text-amber-300 transition min-h-10"
        >
          <Users className="h-4 w-4" />
          {groupCode === 'GLOBAL' ? 'טבלה כללית (שנה ליגה)' : `ליגה: ${groupCode}`}
        </button>

        <button
          type="button"
          onClick={() => setShowRules(true)}
          className="flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-300 transition min-h-10"
        >
          <HelpCircle className="h-4 w-4 text-cyan-400" />
          איך משחקים?
        </button>
      </div>

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center text-center py-1"
      >
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 border border-cyan-500/30 px-3.5 py-1 text-xs font-bold text-cyan-300">
          <Calendar className="h-3.5 w-3.5" />
          האתגר היומי #{dayNumber} • {dateKey}
        </div>

        <h1 className="text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-b from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
          על הקשקש
        </h1>

        <p className="mt-2 max-w-xs text-sm text-slate-300 leading-relaxed">
          כולם מקבלים את אותן {board.totalRounds} שאלות היום. התקרבו לגבול —{' '}
          <span className="text-rose-400 font-bold">בלי לחצות אותו!</span>
        </p>
      </motion.div>

      {/* Either Completed Summary OR Quick Profile + Play */}
      {isCompleted ? (
        <div className="w-full rounded-3xl bg-slate-900/90 border border-emerald-500/30 p-5 text-center space-y-4 shadow-xl my-auto">
          <div className="text-xs font-bold text-emerald-300">
            כבר השלמת את המשחק היומי #{dayNumber}!
          </div>
          <div className="text-4xl font-black text-white">
            {myEntry.totalScore.toLocaleString()}{' '}
            <span className="text-base font-bold text-slate-400">נקודות</span>
          </div>

          <div className="flex justify-center gap-2 text-2xl">
            {Array.from({ length: board.totalRounds }).map((_, i) => {
              const sub = myEntry.rounds[i];
              if (sub?.status === 'skipped') return <span key={i}>🟦</span>;
              if (!sub || sub.status !== 'valid') return <span key={i}>🟥</span>;
              return <span key={i}>{sub.points >= 700 ? '🟩' : '🟨'}</span>;
            })}
          </div>

          <button
            type="button"
            onClick={onViewLeaderboard}
            className="w-full min-h-14 flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-l from-amber-500 to-emerald-500 text-slate-950 font-black text-lg shadow-lg active:scale-[0.98] transition"
          >
            <Trophy className="h-5 w-5" />
            טבלת המובילים של היום ({totalPlayersToday})
          </button>
        </div>
      ) : (
        <form
          onSubmit={handlePlaySubmit}
          className="w-full rounded-3xl bg-slate-900/80 border border-white/15 p-4 space-y-4 shadow-xl mt-auto"
        >
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              הכינוי שלך בטבלה
            </label>
            <input
              type="text"
              maxLength={16}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="הזינו כינוי..."
              required
              className="w-full min-h-12 rounded-2xl bg-slate-950 border border-white/15 px-4 text-base font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              בחרו אווטאר
            </label>
            <div className="grid grid-cols-6 gap-1.5">
              {AVATARS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setAvatar(em)}
                  className={`h-11 rounded-xl text-xl flex items-center justify-center transition ${
                    avatar === em
                      ? 'bg-cyan-500/25 border-2 border-cyan-400 scale-105'
                      : 'bg-slate-950/80 border border-white/10 hover:bg-white/5'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full min-h-14 flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-l from-cyan-500 to-emerald-500 disabled:opacity-40 text-slate-950 font-black text-lg shadow-lg shadow-cyan-500/25 active:scale-[0.98] transition"
          >
            <Play className="h-5 w-5 fill-current" />
            {completedCount > 0
              ? `המשך מסיבוב ${completedCount + 1}/${board.totalRounds}`
              : 'שחק את המשחק היומי'}
          </button>

          {totalPlayersToday > 0 && (
            <button
              type="button"
              onClick={onViewLeaderboard}
              className="w-full min-h-10 text-xs font-bold text-slate-400 hover:text-cyan-300 transition"
            >
              צפה בטבלת היום ({totalPlayersToday} שחקנים כבר שיחקו)
            </button>
          )}
        </form>
      )}

      {/* Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setShowRules(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-slate-900 border border-white/15 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-white">איך משחקים על הקשקש?</h2>
                <button
                  type="button"
                  onClick={() => setShowRules(false)}
                  className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                <div className="flex gap-3 items-start rounded-2xl bg-white/5 p-3">
                  <Calendar className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-white">משחק יומי אחיד:</strong> בכל יום מתפרסם אתגר חדש של 7 שאלות שזהה לכולם — כמו וורדל או קריליון!
                  </p>
                </div>
                <div className="flex gap-3 items-start rounded-2xl bg-white/5 p-3">
                  <Target className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-white">60 שניות לסיבוב:</strong> הקלידו או בחרו תשובה שמתקרבת כמה שיותר לגבול המספרי — בלי לחצות אותו.
                  </p>
                </div>
                <div className="flex gap-3 items-start rounded-2xl bg-white/5 p-3">
                  <Flame className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-white">ניקוד, דילוג ופסילה:</strong> חציתם את הגבול? <span className="text-rose-400 font-bold">0 נקודות.</span> נשארתם בצד הבטוח? 50–1,000 נקודות! לא בטוחים? אפשר לדלג פעם אחת בלבד במשחק ולקבל <span className="text-amber-300 font-bold">200 נקודות בטוחות!</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRules(false)}
                className="w-full min-h-12 rounded-2xl bg-cyan-500 text-slate-950 font-black text-base"
              >
                הבנתי, בואו נשחק!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Friend League Modal */}
      <AnimatePresence>
        {showLeagueModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setShowLeagueModal(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-slate-900 border border-white/15 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-white">ליגת חברים יומית</h2>
                <button
                  type="button"
                  onClick={() => setShowLeagueModal(false)}
                  className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/5 text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                רוצים טבלה פרטית רק של החבר&apos;ה? צרו קוד ליגה של 4 תווים (או הזינו קוד קיים) ושלחו לחברים — בכל יום תתחרו בטבלה המשותפת שלכם!
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={leagueInput}
                  onChange={(e) => setLeagueInput(e.target.value.toUpperCase())}
                  placeholder="קוד ליגה (4 תווים)"
                  dir="ltr"
                  className="flex-1 min-h-12 rounded-2xl bg-slate-950 border border-white/15 px-4 text-center text-xl font-black tracking-[0.25em] text-amber-300 placeholder:text-slate-600 placeholder:text-sm placeholder:tracking-normal focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setLeagueInput(generateGroupCode())}
                  className="min-h-12 px-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-cyan-300"
                >
                  קוד אקראי
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onChangeGroup('GLOBAL');
                    setShowLeagueModal(false);
                  }}
                  className="flex-1 min-h-12 rounded-2xl bg-slate-800 text-slate-200 font-bold text-sm"
                >
                  טבלה כללית
                </button>
                <button
                  type="button"
                  disabled={leagueInput.trim().length < 4}
                  onClick={() => {
                    onChangeGroup(leagueInput.trim().toUpperCase());
                    setShowLeagueModal(false);
                  }}
                  className="flex-1 min-h-12 rounded-2xl bg-amber-500 disabled:opacity-40 text-slate-950 font-black text-sm"
                >
                  שמור ליגה
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
