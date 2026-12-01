import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Flame, X, LogOut } from 'lucide-react';
import { generatePuzzleStream } from '../engine/puzzleGenerator';
import {
  calculatePuzzlePoints,
  calculateRoundXp,
  getLevelFromXp,
  getStreakMultiplier,
  getTodayDateKey,
} from '../engine/progression';
import { translations, getDifficultyLabel } from '../i18n/translations';
import { soundEngine } from '../utils/sound';
import { MatrixTileView, PuzzleVisualBoard, RotationGridView } from './PuzzleVisuals';
import type {
  Difficulty,
  GameMode,
  Language,
  PlayerProfile,
  Puzzle,
  PuzzleChoice,
  RoundHistoryItem,
  RoundSummary,
} from '../types/game';

interface GameArenaProps {
  mode: GameMode;
  difficulty: Difficulty;
  lang: Language;
  profile: PlayerProfile;
  onFinish: (summary: RoundSummary) => void;
  onExit: () => void;
}

const ROUND_DURATION_MS = 60000;

export const GameArena: React.FC<GameArenaProps> = ({
  mode,
  difficulty,
  lang,
  profile,
  onFinish,
  onExit,
}) => {
  const t = translations[lang];
  const todayKey = getTodayDateKey();

  const [puzzles, setPuzzles] = useState<Puzzle[]>(() =>
    generatePuzzleStream(
      mode === 'daily' ? 'medium' : difficulty,
      45,
      mode === 'daily' ? `brainrush_daily_${todayKey}` : undefined
    )
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(ROUND_DURATION_MS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [history, setHistory] = useState<RoundHistoryItem[]>([]);
  const [feedback, setFeedback] = useState<{
    choiceId: string;
    isCorrect: boolean;
    points: number;
  } | null>(null);

  const roundStartRef = useRef<number>(performance.now());
  const puzzleStartRef = useRef<number>(performance.now());
  const lastSecondTickRef = useRef<number>(60);
  const finishedRef = useRef<boolean>(false);
  const scoreRef = useRef(0);
  const bestStreakRef = useRef(0);
  const historyRef = useRef<RoundHistoryItem[]>([]);

  scoreRef.current = score;
  bestStreakRef.current = bestStreak;
  historyRef.current = history;

  const finalizeRound = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const finalHistory = historyRef.current;
    const correctCount = finalHistory.filter((h) => h.correct).length;
    const totalCount = finalHistory.length;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const firstDailyToday =
      mode === 'daily' && !profile.dailyCompletedDates.includes(todayKey);

    const xpEarned = calculateRoundXp(
      scoreRef.current,
      correctCount,
      totalCount,
      mode,
      firstDailyToday
    );

    const prevLvl = getLevelFromXp(profile.xp).level;
    const nextLvl = getLevelFromXp(profile.xp + xpEarned).level;
    soundEngine.playRoundEnd(nextLvl > prevLvl);

    onFinish({
      mode,
      difficulty: mode === 'daily' ? 'medium' : difficulty,
      score: scoreRef.current,
      xpEarned,
      correctCount,
      totalCount,
      accuracy,
      bestStreak: bestStreakRef.current,
      previousLevel: prevLvl,
      newLevel: nextLvl,
      isNewBest: scoreRef.current > profile.bestScore,
      dailyCompleted: mode === 'daily',
      history: finalHistory,
    });
  }, [difficulty, mode, onFinish, profile.bestScore, profile.dailyCompletedDates, profile.xp, todayKey]);

  // High-precision 60-second timer
  useEffect(() => {
    soundEngine.playStart();
    roundStartRef.current = performance.now();
    puzzleStartRef.current = performance.now();

    let rafId = 0;
    const tick = () => {
      if (finishedRef.current) return;
      const elapsed = performance.now() - roundStartRef.current;
      const remaining = Math.max(0, ROUND_DURATION_MS - elapsed);
      setTimeLeftMs(remaining);

      const ceilSec = Math.ceil(remaining / 1000);
      if (ceilSec !== lastSecondTickRef.current && ceilSec > 0 && ceilSec <= 10) {
        lastSecondTickRef.current = ceilSec;
        soundEngine.playTick(ceilSec <= 5);
      }

      if (remaining <= 0) {
        finalizeRound();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finalizeRound]);

  const currentPuzzle = puzzles[currentIndex];

  const handleSelectChoice = useCallback(
    (choice: PuzzleChoice) => {
      if (feedback || finishedRef.current || !currentPuzzle) return;

      const timeTakenMs = Math.max(150, performance.now() - puzzleStartRef.current);
      const isCorrect = choice.isCorrect;

      let pointsEarned = 0;
      if (isCorrect) {
        pointsEarned = calculatePuzzlePoints(difficulty, mode, streak, timeTakenMs);
        const nextStreak = streak + 1;
        setScore((prev) => prev + pointsEarned);
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        soundEngine.playCorrect(nextStreak);
      } else {
        setStreak(0);
        soundEngine.playWrong();
      }

      const item: RoundHistoryItem = {
        puzzle: currentPuzzle,
        selectedChoiceId: choice.id,
        correct: isCorrect,
        pointsEarned,
        timeTakenMs,
      };
      setHistory((prev) => [...prev, item]);
      setFeedback({ choiceId: choice.id, isCorrect, points: pointsEarned });

      // Append more puzzles if player is racing past buffer
      if (currentIndex >= puzzles.length - 5) {
        const extra = generatePuzzleStream(
          mode === 'daily' ? 'medium' : difficulty,
          25,
          mode === 'daily' ? `brainrush_daily_${todayKey}_ext_${puzzles.length}` : undefined
        );
        setPuzzles((prev) => [...prev, ...extra]);
      }

      window.setTimeout(() => {
        if (finishedRef.current) return;
        setFeedback(null);
        setCurrentIndex((prev) => prev + 1);
        puzzleStartRef.current = performance.now();
      }, 280);
    },
    [currentIndex, currentPuzzle, difficulty, feedback, mode, puzzles.length, streak, todayKey]
  );

  // Desktop keyboard shortcuts 1-4
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentPuzzle || feedback) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx >= 0 && currentPuzzle.choices[idx]) {
        e.preventDefault();
        handleSelectChoice(currentPuzzle.choices[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentPuzzle, feedback, handleSelectChoice]);

  const secondsLeft = Math.ceil(timeLeftMs / 1000);
  const progressPct = Math.max(0, Math.min(100, (timeLeftMs / ROUND_DURATION_MS) * 100));
  const isUrgent = secondsLeft <= 10;
  const multiplier = getStreakMultiplier(streak);
  const isVisualChoices = currentPuzzle?.choices.some(
    (c) => c.matrixCell || c.rotationGrid
  );

  return (
    <div className="min-h-[calc(100dvh-56px)] flex flex-col justify-between max-w-3xl mx-auto px-4 pt-3 pb-6 select-none">
      {/* Compact Top HUD */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <button
            type="button"
            onClick={() => {
              finishedRef.current = true;
              soundEngine.playClick();
              onExit();
            }}
            className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/70 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.game.quit}</span>
          </button>

          <div className="flex items-center gap-3 sm:gap-5">
            {/* Streak */}
            <div className="flex items-center gap-1.5">
              <Flame
                className={`w-4 h-4 ${
                  streak >= 2
                    ? 'text-amber-500'
                    : 'text-slate-300 dark:text-slate-600'
                }`}
              />
              <span className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100">
                {streak}
              </span>
              {multiplier > 1 && (
                <span className="font-mono-num text-xs font-bold text-amber-600 dark:text-amber-400">
                  ×{multiplier}
                </span>
              )}
            </div>

            {/* Score */}
            <div className="text-end">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 me-1.5">
                {t.game.score}
              </span>
              <span className="font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                {score}
              </span>
            </div>

            {/* Countdown Clock */}
            <div
              className={`min-w-[3.5rem] px-2.5 py-1 rounded-xl text-center font-mono-num font-bold text-lg border transition-colors ${
                isUrgent
                  ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
              }`}
            >
              {secondsLeft}s
            </div>
          </div>
        </div>

        {/* Sleek Linear Time Bar */}
        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full transition-colors duration-200 ${
              isUrgent ? 'bg-rose-600' : 'bg-blue-600'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Center Puzzle Stage */}
      {currentPuzzle && (
        <div className="my-auto py-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPuzzle.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={`relative rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm ${
                feedback && !feedback.isCorrect ? 'animate-shake' : ''
              }`}
            >
              {/* Clean Unboxed Metadata Header */}
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {currentPuzzle.categoryLabel[lang]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {mode === 'daily'
                      ? t.game.dailyTag
                      : getDifficultyLabel(difficulty, lang)}
                  </span>
                </div>
                <span className="font-mono-num">
                  #{currentIndex + 1}
                </span>
              </div>

              <h2 className="font-display font-semibold text-base sm:text-lg text-slate-900 dark:text-slate-100 text-center mb-4 text-balance">
                {currentPuzzle.prompt[lang]}
              </h2>

              <PuzzleVisualBoard
                visual={currentPuzzle.visual}
                puzzleId={currentPuzzle.id}
                lang={lang}
              />

              {/* Floating Score Feedback */}
              {feedback && (
                <div className="mt-3 flex items-center justify-center gap-1.5 text-sm font-bold">
                  {feedback.isCorrect ? (
                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      {t.game.correct} +{feedback.points}
                    </span>
                  ) : (
                    <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                      <X className="w-4 h-4" />
                      {t.game.wrong}
                    </span>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Lower Ergonomic Thumb-Zone: 4 Answer Choices */}
      {currentPuzzle && (
        <div className="pt-2">
          <div className="grid grid-cols-2 gap-3">
            {currentPuzzle.choices.map((choice, idx) => {
              const isSelected = feedback?.choiceId === choice.id;
              const showRight = feedback !== null && choice.isCorrect;
              const showWrong = isSelected && !choice.isCorrect;

              let btnStyle =
                'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 text-slate-900 dark:text-slate-100';
              if (showRight) {
                btnStyle =
                  'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/30';
              } else if (showWrong) {
                btnStyle =
                  'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-700 dark:text-rose-300 ring-2 ring-rose-500/30';
              } else if (feedback !== null) {
                btnStyle =
                  'bg-white/60 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800 opacity-60';
              }

              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={feedback !== null}
                  onClick={() => handleSelectChoice(choice)}
                  className={`relative rounded-2xl border-2 px-3 py-3 transition-all duration-150 active:scale-[0.97] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isVisualChoices ? 'min-h-[88px] sm:min-h-[96px]' : 'min-h-[68px] sm:min-h-[72px]'
                  } ${btnStyle}`}
                >
                  <span className="hidden sm:flex absolute top-2 start-2.5 text-[11px] font-mono-num text-slate-400">
                    {idx + 1}
                  </span>

                  {choice.matrixCell ? (
                    <div className="w-14 h-14 flex items-center justify-center">
                      <MatrixTileView
                        cell={choice.matrixCell}
                        uid={`${currentPuzzle.id}_ch_${idx}`}
                        compact
                      />
                    </div>
                  ) : choice.rotationGrid ? (
                    <RotationGridView grid={choice.rotationGrid} compact />
                  ) : (
                    <span className="font-display font-bold text-lg sm:text-xl text-center leading-tight">
                      {choice.label?.[lang]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="hidden sm:block text-center text-xs text-slate-400 dark:text-slate-500 mt-2.5">
            {t.game.keyboardHint}
          </p>
        </div>
      )}
    </div>
  );
};
