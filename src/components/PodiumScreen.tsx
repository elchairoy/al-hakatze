import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Share2, Crown, Clock, Bot } from 'lucide-react';
import { isFirebaseConfigured } from '../config/firebase';
import type { DailyBoardState } from '../types/game';
import { sound } from '../utils/sound';

interface PodiumScreenProps {
  dayNumber: number;
  board: DailyBoardState;
  currentPlayerId: string;
  onAddDemoFriend: () => void;
}

function getTimeUntilMidnight(): string {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function PodiumScreen({
  dayNumber,
  board,
  currentPlayerId,
  onAddDemoFriend,
}: PodiumScreenProps) {
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(getTimeUntilMidnight);

  useEffect(() => {
    sound.playPodium();
    const timer = setInterval(() => setCountdown(getTimeUntilMidnight()), 1000);
    return () => clearInterval(timer);
  }, []);

  const ranked = Object.values(board.entries).sort(
    (a, b) => b.totalScore - a.totalScore
  );
  const top3 = ranked.slice(0, 3);
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);

  const myEntry = board.entries[currentPlayerId];
  const emojiGrid = myEntry
    ? Array.from({ length: board.totalRounds })
        .map((_, i) => {
          const sub = myEntry.rounds[i];
          if (sub?.status === 'skipped') return '🟦';
          if (!sub || sub.status !== 'valid') return '🟥';
          return sub.points >= 700 ? '🟩' : '🟨';
        })
        .join('')
    : '';

  const shareUrl =
    board.groupCode !== 'GLOBAL'
      ? `${window.location.origin}${window.location.pathname}?group=${board.groupCode}`
      : `${window.location.origin}${window.location.pathname}`;

  const whatsappText = `על הקשקש #${dayNumber} 🎯🔥\n${
    myEntry ? `השגתי ${myEntry.totalScore.toLocaleString()} נקודות!\n${emojiGrid}\n` : ''
  }בואו לשחק את המשחק של היום:\n${shareUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('העתיקו את התוצאה לשיתוף:', whatsappText);
    }
  };

  const handleWhatsAppShare = () => {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(whatsappText)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="flex flex-1 flex-col justify-between px-4 py-4 max-w-lg mx-auto w-full gap-4 overflow-y-auto">
      <div className="text-center">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 border border-amber-400/40 px-4 py-1.5 text-xs font-black text-amber-300 mb-2"
        >
          <Crown className="h-4 w-4" />
          טבלת היום #{dayNumber}
          {board.groupCode !== 'GLOBAL' ? ` • ליגה ${board.groupCode}` : ' • כללי'}
        </motion.div>
        <h2 className="text-2xl sm:text-3xl font-black text-white">
          דירוג המובילים
        </h2>
        <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
          <Clock className="h-3.5 w-3.5 text-cyan-400" />
          המשחק היומי הבא בעוד <span dir="ltr" className="text-cyan-300 font-bold">{countdown}</span>
        </div>
      </div>

      {/* Visual Podium */}
      {top3.length >= 2 && (
        <div className="flex items-end justify-center gap-2.5 pt-3 pb-1">
          {podiumOrder.map((player) => {
            const rank = ranked.findIndex((p) => p.id === player.id) + 1;
            const heightClass =
              rank === 1 ? 'h-32' : rank === 2 ? 'h-24' : 'h-20';
            const bgClass =
              rank === 1
                ? 'bg-gradient-to-t from-amber-500/30 to-amber-400/10 border-amber-400/50'
                : rank === 2
                  ? 'bg-gradient-to-t from-slate-400/25 to-slate-400/5 border-slate-300/40'
                  : 'bg-gradient-to-t from-orange-700/30 to-orange-600/10 border-orange-500/40';

            return (
              <motion.div
                key={player.id}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: rank * 0.12, type: 'spring' }}
                className="flex flex-col items-center flex-1 max-w-[115px]"
              >
                <div className="text-3xl mb-1">{player.avatar}</div>
                <div className="text-xs font-bold text-white truncate max-w-full mb-1">
                  {player.name}
                </div>
                <div
                  className={`w-full ${heightClass} rounded-t-2xl border-t border-x ${bgClass} flex flex-col items-center justify-center p-2 text-center`}
                >
                  <span className="text-xl font-black text-white">#{rank}</span>
                  <span className="text-xs font-bold text-cyan-300 mt-0.5">
                    {player.totalScore.toLocaleString()} נק׳
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Full Daily Leaderboard */}
      <div className="space-y-2">
        {ranked.map((player, idx) => {
          const isMe = player.id === currentPlayerId;
          return (
            <div
              key={player.id}
              className={`flex items-center justify-between rounded-2xl px-4 py-3 border ${
                isMe
                  ? 'bg-cyan-500/15 border-cyan-400/50'
                  : 'bg-slate-900/80 border-white/10'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-base font-black text-slate-400 w-6">
                  #{idx + 1}
                </span>
                <span className="text-2xl">{player.avatar}</span>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-white truncate">
                    {player.name} {isMe && '(אתם)'}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {player.status === 'completed'
                      ? `סיים • ${player.bustCount} פסילות`
                      : `באמצע (${Object.keys(player.rounds).length}/${board.totalRounds})`}
                  </div>
                </div>
              </div>

              <div className="text-left shrink-0">
                <div className="text-lg font-black text-cyan-300">
                  {player.totalScore.toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-400">נקודות</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Wordle/Krillion-Style Share + Demo Button */}
      <div className="space-y-2.5 pt-1 pb-2 shrink-0">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-14 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-cyan-500 to-emerald-500 text-slate-950 font-black text-base shadow-lg active:scale-[0.98] transition"
          >
            {copied ? (
              <>
                <Check className="h-5 w-5" />
                התוצאה הועתקה!
              </>
            ) : (
              <>
                <Copy className="h-5 w-5" />
                שתף תוצאה לוואטסאפ
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="min-h-14 px-4 flex items-center justify-center gap-2 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-sm transition active:scale-[0.98]"
          >
            <Share2 className="h-5 w-5" />
            וואטסאפ
          </button>
        </div>

        {!isFirebaseConfigured && (
          <button
            type="button"
            onClick={onAddDemoFriend}
            className="w-full min-h-11 flex items-center justify-center gap-2 rounded-2xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-200 font-bold text-xs transition"
          >
            <Bot className="h-4 w-4" />
            הוסף תוצאת חבר לדוגמה לטבלת היום (מצב מקומי)
          </button>
        )}
      </div>
    </div>
  );
}
