import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Lock,
  Clock,
  Sparkles,
  Check,
  AlertCircle,
  SkipForward,
  Globe,
} from 'lucide-react';
import type { EntityOption, PromptItem } from '../types/game';
import { matchEntity } from '../utils/hebrewMatch';
import { resolveAnswerFromWikidata } from '../services/wikidataService';
import { sound } from '../utils/sound';

interface QuestionPhaseProps {
  prompt: PromptItem;
  roundDurationSec: number;
  roundIndex: number;
  canSkip: boolean;
  onSubmitAnswer: (text: string, resolvedEntity?: EntityOption | null) => Promise<void> | void;
  onSkip: () => Promise<void> | void;
}

export function QuestionPhase({
  prompt,
  roundDurationSec,
  roundIndex,
  canSkip,
  onSubmitAnswer,
  onSkip,
}: QuestionPhaseProps) {
  const [text, setText] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(roundDurationSec);
  const [submitting, setSubmitting] = useState(false);
  const [wikiChecking, setWikiChecking] = useState(false);
  const [wikiMatch, setWikiMatch] = useState<EntityOption | null>(null);
  const submittedRef = useRef(false);
  const lastTickSecRef = useRef<number | null>(null);
  const onSubmitAnswerRef = useRef(onSubmitAnswer);

  useEffect(() => {
    onSubmitAnswerRef.current = onSubmitAnswer;
  }, [onSubmitAnswer]);

  useEffect(() => {
    submittedRef.current = false;
    lastTickSecRef.current = null;
    const endTime = Date.now() + roundDurationSec * 1000;

    const interval = setInterval(() => {
      const remainingMs = Math.max(0, endTime - Date.now());
      const sec = Math.ceil(remainingMs / 1000);
      setSecondsLeft(sec);

      if (sec <= 10 && sec > 0 && lastTickSecRef.current !== sec) {
        lastTickSecRef.current = sec;
        if (sec <= 5) {
          sound.playUrgentTick();
        } else {
          sound.playTick();
        }
      }

      if (remainingMs <= 0 && !submittedRef.current) {
        submittedRef.current = true;
        setSubmitting(true);
        // Time expired without locking in a valid category entity -> timeout (0 pts)
        onSubmitAnswerRef.current('', null);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [roundIndex, roundDurationSec]);

  const trimmed = text.trim();

  const matched = useMemo(() => {
    if (trimmed.length === 0) return null;
    return matchEntity(text, prompt.entities);
  }, [text, trimmed.length, prompt.entities]);

  // Debounced live Wikidata lookup when local bank doesn't match
  useEffect(() => {
    if (matched || trimmed.length < 2 || !prompt.wikidata) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!cancelled) setWikiChecking(true);
      const res = await resolveAnswerFromWikidata(trimmed, prompt.wikidata!);
      if (!cancelled) {
        setWikiMatch(res);
        setWikiChecking(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [trimmed, matched, prompt.wikidata]);

  const recognizedEntity = matched ?? wikiMatch;

  const progressPct = Math.max(
    0,
    Math.min(100, (secondsLeft / roundDurationSec) * 100)
  );
  const isUrgent = secondsLeft <= 10;

  const handleLockIn = async () => {
    if (!recognizedEntity || submittedRef.current || wikiChecking) return;
    submittedRef.current = true;
    setSubmitting(true);
    sound.playLockIn();
    await onSubmitAnswer(recognizedEntity.name, recognizedEntity);
  };

  const handleSkip = async () => {
    if (!canSkip || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    sound.playLockIn();
    await onSkip();
  };

  return (
    <div className="flex flex-1 flex-col justify-between px-4 py-3 max-w-lg mx-auto w-full gap-3">
      {/* Top Timer & Category */}
      <div className="space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 px-3 py-1 text-xs font-bold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            {prompt.category}
          </span>

          <div
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-black border ${
              isUrgent
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 animate-pulse'
                : 'bg-slate-900 border-white/15 text-slate-200'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span dir="ltr">{secondsLeft}s</span>
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
          <motion.div
            className={`h-full rounded-full transition-colors ${
              isUrgent
                ? 'bg-gradient-to-l from-rose-500 to-amber-500'
                : 'bg-gradient-to-l from-cyan-400 to-emerald-400'
            }`}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>
      </div>

      {/* Prompt Card */}
      <motion.div
        key={prompt.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-gradient-to-b from-slate-900 to-slate-900/70 border border-white/15 p-5 shadow-xl"
      >
        <div className="text-xs font-bold text-amber-300 mb-2">
          קו הגבול: {prompt.boundaryLabel}
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
          {prompt.prompt}
        </h2>
      </motion.div>

      {/* No-Spoiler Input + Category Validation */}
      <div className="flex flex-col gap-2.5 mt-auto">
        <div className="min-h-6 flex items-center px-1">
          {trimmed.length === 0 ? (
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              {prompt.wikidata && <Globe className="h-3.5 w-3.5 text-cyan-400" />}
              הקלידו תשובה שמתאימה לקטגוריה
            </span>
          ) : wikiChecking ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
              <Globe className="h-3.5 w-3.5 animate-spin" />
              בודק התאמה לקטגוריה...
            </span>
          ) : recognizedEntity ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-0.5 text-xs font-bold text-emerald-300">
              <Check className="h-3.5 w-3.5" />
              זוהה: {recognizedEntity.name}
            </span>
          ) : trimmed.length >= 2 ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <AlertCircle className="h-3.5 w-3.5" />
              לא זוהה כתשובה מתאימה לקטגוריה — נסו שוב או דלגו
            </span>
          ) : null}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLockIn();
          }}
          className="flex flex-col gap-2.5 pb-1"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setWikiMatch(null);
              setWikiChecking(false);
            }}
            disabled={submitting}
            placeholder="הקלידו תשובה..."
            className="w-full min-h-12 rounded-2xl bg-slate-900 border border-white/20 px-4 text-base font-bold text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 disabled:opacity-60"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!recognizedEntity || submitting || wikiChecking}
              className="flex-1 min-h-14 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-cyan-500 to-emerald-500 disabled:opacity-40 text-slate-950 font-black text-lg shadow-lg shadow-cyan-500/25 active:scale-[0.98] transition"
            >
              <Lock className="h-5 w-5" />
              {submitting ? 'שומר...' : 'נעל תשובה'}
            </button>

            <button
              type="button"
              disabled={!canSkip || submitting}
              onClick={handleSkip}
              className="min-h-14 px-4 flex items-center justify-center gap-1.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 border border-amber-500/40 text-amber-300 font-bold text-sm active:scale-[0.98] transition shrink-0"
            >
              <SkipForward className="h-4 w-4" />
              {canSkip ? 'דלג (+200)' : 'דילוג נוצל'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
