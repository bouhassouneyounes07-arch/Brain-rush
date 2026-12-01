import React from 'react';
import { motion } from 'motion/react';
import { Award, Check, Flame, Home, RotateCcw, Trophy, X } from 'lucide-react';
import { getLevelFromXp } from '../engine/progression';
import { getDifficultyLabel, getRankTitle, translations } from '../i18n/translations';
import { soundEngine } from '../utils/sound';
import type { Language, PlayerProfile, RoundSummary } from '../types/game';

interface RoundSummaryProps {
  summary: RoundSummary;
  profile: PlayerProfile;
  lang: Language;
  onPlayAgain: () => void;
  onGoHome: () => void;
  onViewLeaderboard: () => void;
}

export const RoundSummaryView: React.FC<RoundSummaryProps> = ({
  summary,
  profile,
  lang,
  onPlayAgain,
  onGoHome,
  onViewLeaderboard,
}) => {
  const t = translations[lang];
  const lvlInfo = getLevelFromXp(profile.xp);
  const leveledUp = summary.newLevel > summary.previousLevel;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-3xl mx-auto px-4 py-6 pb-24 md:pb-10 space-y-5"
    >
      {/* Hero Result Card */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span>
            {summary.mode === 'daily'
              ? t.summary.dailyComplete
              : t.summary.roundComplete}
            {' · '}
            {getDifficultyLabel(
              summary.mode === 'daily' ? 'daily' : summary.difficulty,
              lang
            )}
          </span>
          {summary.isNewBest && summary.score > 0 && (
            <span className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              {t.summary.newRecord}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {t.summary.finalScore}
            </div>
            <div className="font-display font-extrabold text-5xl sm:text-6xl font-mono-num text-slate-900 dark:text-white tracking-tight mt-1">
              {summary.score.toLocaleString()}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-start sm:text-end">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.summary.xpGained}
              </div>
              <div className="font-mono-num font-bold text-2xl text-blue-600 dark:text-blue-400">
                +{summary.xpEarned} XP
              </div>
            </div>
          </div>
        </div>

        {/* 3 Key Stats Row */}
        <div className="grid grid-cols-3 gap-4 py-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.summary.solvedCount}
            </div>
            <div className="font-mono-num font-bold text-xl text-slate-900 dark:text-slate-100 mt-0.5">
              {summary.correctCount}/{summary.totalCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.summary.accuracy}
            </div>
            <div className="font-mono-num font-bold text-xl text-emerald-600 dark:text-emerald-400 mt-0.5">
              {summary.accuracy}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.summary.bestCombo}
            </div>
            <div className="font-mono-num font-bold text-xl text-amber-600 dark:text-amber-400 mt-0.5 flex items-center gap-1">
              <Flame className="w-4 h-4" />
              {summary.bestStreak}
            </div>
          </div>
        </div>

        {/* Level & XP Bar */}
        <div className="pt-5">
          <div className="flex items-center justify-between text-sm mb-2">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
              <span>
                {t.summary.levelLabel} {lvlInfo.level}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-slate-600 dark:text-slate-300">
                {getRankTitle(lvlInfo.level, lang)}
              </span>
              {leveledUp && (
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                  ({t.summary.levelUp})
                </span>
              )}
            </div>
            <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
              {lvlInfo.currentLevelXp} / {lvlInfo.nextLevelSpan} XP
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${lvlInfo.progressPct}%` }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-blue-600 rounded-full"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onPlayAgain();
            }}
            className="sm:col-span-1 min-h-[48px] px-4 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98] whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.summary.playAgain}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onViewLeaderboard();
            }}
            className="min-h-[48px] px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>{t.summary.viewLeaderboard}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onGoHome();
            }}
            className="min-h-[48px] px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>{t.summary.backHome}</span>
          </button>
        </div>
      </div>

      {/* Round Breakdown */}
      {summary.history.length > 0 && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 mb-4">
            {t.summary.reviewTitle}
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {summary.history.map((item, idx) => (
              <div key={idx} className="py-3 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      item.correct
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {item.correct ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <X className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {item.puzzle.categoryLabel[lang]}
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                      {item.puzzle.prompt[lang]}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {item.puzzle.explanation[lang]}
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold shrink-0 text-slate-700 dark:text-slate-300">
                  {item.correct ? `+${item.pointsEarned}` : '0'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};
