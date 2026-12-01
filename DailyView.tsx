import React from 'react';
import { Calendar, CheckCircle2, Clock, Flame, Play, Sparkles } from 'lucide-react';
import { getTimeUntilDailyReset, getTodayDateKey } from '../engine/progression';
import { translations } from '../i18n/translations';
import { soundEngine } from '../utils/sound';
import type { Language, LeaderboardEntry, PlayerProfile } from '../types/game';

interface DailyViewProps {
  lang: Language;
  profile: PlayerProfile;
  dailyLeaders: LeaderboardEntry[];
  onStartDaily: () => void;
}

export const DailyView: React.FC<DailyViewProps> = ({
  lang,
  profile,
  dailyLeaders,
  onStartDaily,
}) => {
  const t = translations[lang];
  const todayKey = getTodayDateKey();
  const isDone = profile.dailyCompletedDates.includes(todayKey);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
            <Calendar className="w-4 h-4" />
            {t.daily.todaysSeed} · {todayKey}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono-num">
            <Clock className="w-3.5 h-3.5" />
            {t.daily.resetsIn} {getTimeUntilDailyReset()}
          </span>
        </div>

        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white text-balance">
          {t.daily.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5 mb-6">
          {t.daily.subtitle}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-slate-100 dark:border-slate-800 mb-6">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.daily.streakLabel}
            </div>
            <div className="font-mono-num font-bold text-2xl text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
              <Flame className="w-5 h-5 text-amber-500" />
              {profile.dailyStreak} {t.daily.days}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.summary.xpGained}
            </div>
            <div className="font-mono-num font-bold text-xl text-blue-600 dark:text-blue-400 flex items-center gap-1.5 mt-1">
              <Sparkles className="w-4 h-4" />
              {t.daily.dailyReward}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.home.yourRank}
            </div>
            <div className="font-mono-num font-bold text-2xl text-slate-900 dark:text-white mt-0.5">
              {isDone ? profile.lastDailyScore.toLocaleString() : '—'}
            </div>
          </div>
        </div>

        {isDone && (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 mb-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-sm text-emerald-900 dark:text-emerald-200">
                {t.daily.completedBanner}
              </div>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                {t.daily.replayNote}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onStartDaily();
          }}
          className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>{isDone ? t.daily.replayPractice : t.daily.startDaily}</span>
        </button>
      </div>

      {/* Daily Leaderboard */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
        <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white mb-4">
          {t.daily.title} · {t.nav.leaderboard}
        </h2>
        {dailyLeaders.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
            {t.leaderboard.empty}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {dailyLeaders.slice(0, 10).map((entry, idx) => (
              <div key={entry.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-num text-sm font-bold w-6 text-slate-400">
                    {idx + 1}
                  </span>
                  <span className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate">
                    {entry.name}
                  </span>
                  {entry.isCurrentUser && (
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      ({t.leaderboard.youBadge})
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                    {entry.accuracy}%
                  </span>
                  <span className="font-mono-num text-sm font-bold text-slate-900 dark:text-white">
                    {entry.score.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
