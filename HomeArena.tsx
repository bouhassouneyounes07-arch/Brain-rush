import React from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  Grid2X2,
  Hash,
  Play,
  RotateCw,
  Scale,
  Shapes,
  Trophy,
} from 'lucide-react';
import {
  EMBLEM_IMAGE,
  getAvatarById,
  getLevelFromXp,
  getTimeUntilDailyReset,
  getTodayDateKey,
} from '../engine/progression';
import { getDifficultyLabel, getRankTitle, translations } from '../i18n/translations';
import { soundEngine } from '../utils/sound';
import type {
  Difficulty,
  LeaderboardEntry,
  Language,
  PlayerProfile,
  PuzzleArchetype,
} from '../types/game';

interface HomeArenaProps {
  lang: Language;
  profile: PlayerProfile;
  selectedDifficulty: Difficulty;
  onSelectDifficulty: (d: Difficulty) => void;
  onStartClassic: () => void;
  onStartDaily: () => void;
  onOpenLeaderboard: () => void;
  onOpenProfile: () => void;
  topLeaders: LeaderboardEntry[];
}

const ARCHETYPE_ITEMS: {
  key: PuzzleArchetype;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}[] = [
  { key: 'matrix', icon: Grid2X2, accent: 'text-blue-600 dark:text-blue-400' },
  { key: 'scale', icon: Scale, accent: 'text-amber-600 dark:text-amber-400' },
  { key: 'rotation', icon: RotateCw, accent: 'text-emerald-600 dark:text-emerald-400' },
  { key: 'sequence', icon: Hash, accent: 'text-rose-600 dark:text-rose-400' },
  { key: 'grid_count', icon: Shapes, accent: 'text-blue-600 dark:text-blue-400' },
  { key: 'concept', icon: Compass, accent: 'text-amber-600 dark:text-amber-400' },
];

export const HomeArena: React.FC<HomeArenaProps> = ({
  lang,
  profile,
  selectedDifficulty,
  onSelectDifficulty,
  onStartClassic,
  onStartDaily,
  onOpenLeaderboard,
  onOpenProfile,
  topLeaders,
}) => {
  const t = translations[lang];
  const lvlInfo = getLevelFromXp(profile.xp);
  const avatar = getAvatarById(profile.avatarId);
  const todayKey = getTodayDateKey();
  const dailyDone = profile.dailyCompletedDates.includes(todayKey);
  const accuracy =
    profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-24 md:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column (7 cols on desktop) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Primary Launch Card */}
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-7 shadow-sm">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {t.home.heroKicker}
                </p>
                <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-slate-900 dark:text-white leading-[1.15] text-balance">
                  {t.home.heroTitle}
                </h1>
              </div>

              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center">
                <img
                  src={EMBLEM_IMAGE}
                  alt="BRAIN RUSH"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              {t.home.heroSubtitle}
            </p>

            {/* Difficulty Segmented Control */}
            <div className="mb-5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                {t.home.selectDifficulty}
              </div>
              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((tier) => {
                  const active = selectedDifficulty === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onSelectDifficulty(tier);
                      }}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {getDifficultyLabel(tier, lang)}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {selectedDifficulty === 'easy'
                  ? t.difficulty.easyDesc
                  : selectedDifficulty === 'medium'
                  ? t.difficulty.mediumDesc
                  : t.difficulty.hardDesc}
              </p>
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartClassic();
              }}
              className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-display font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-sm transition-all active:scale-[0.98]"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{t.home.startRound}</span>
            </button>
          </section>

          {/* Six Original Brain Disciplines */}
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
            <div className="mb-4">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {t.home.puzzleShowcaseTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {t.home.puzzleShowcaseSub}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ARCHETYPE_ITEMS.map(({ key, icon: Icon, accent }) => (
                <div
                  key={key}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800"
                >
                  <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <Icon className={`w-4.5 h-4.5 ${accent}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-semibold text-sm text-slate-900 dark:text-slate-100">
                      {t.archetypes[key]}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {t.archetypes[`${key}Desc`]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Side Column (5 cols on desktop) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Daily Challenge Card */}
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
              <span className="flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
                <Calendar className="w-3.5 h-3.5" />
                {t.daily.todaysSeed} · {todayKey}
              </span>
              <span className="font-mono-num">
                {t.daily.resetsIn} {getTimeUntilDailyReset()}
              </span>
            </div>

            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">
              {t.daily.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4">
              {t.daily.subtitle}
            </p>

            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 py-3 border-y border-slate-100 dark:border-slate-800 mb-4">
              <span className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-500" />
                {t.daily.streakLabel}: <strong className="font-mono-num">{profile.dailyStreak}</strong> {t.daily.days}
              </span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {dailyDone ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.home.dailyDoneToday}
                  </span>
                ) : (
                  t.daily.dailyReward
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartDaily();
              }}
              className={`w-full min-h-[48px] px-4 py-3 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98] ${
                dailyDone
                  ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100'
                  : 'bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900'
              }`}
            >
              <span>{dailyDone ? t.daily.replayPractice : t.home.playDaily}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </section>

          {/* Player Snapshot Card */}
          <section
            onClick={() => {
              soundEngine.playClick();
              onOpenProfile();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenProfile();
              }
            }}
            className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 cursor-pointer hover:border-blue-400 dark:hover:border-blue-600 transition-colors"
          >
            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                {avatar.image && (
                  <img
                    src={avatar.image}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display font-bold text-base text-slate-900 dark:text-white truncate">
                  {profile.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.summary.levelLabel} {lvlInfo.level} · {getRankTitle(lvlInfo.level, lang)}
                </div>
              </div>
              <div className="text-end shrink-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.home.yourRank}
                </div>
                <div className="font-mono-num font-bold text-base text-slate-900 dark:text-white">
                  {profile.bestScore.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono-num">{profile.xp.toLocaleString()} XP</span>
                <span className="font-mono-num">
                  {t.summary.accuracy}: {accuracy}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${lvlInfo.progressPct}%` }}
                />
              </div>
            </div>
          </section>

          {/* Compact Leaderboard Preview */}
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>{t.home.topRanksTitle}</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenLeaderboard();
                }}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline min-h-[36px] px-2"
              >
                {t.home.viewAllRanks}
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {topLeaders.slice(0, 5).map((entry, idx) => {
                const entryAvatar = getAvatarById(entry.avatarId);
                return (
                  <div
                    key={entry.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`font-mono-num text-xs font-bold w-5 text-center ${
                          idx === 0
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="w-7 h-7 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                        {entryAvatar.image && (
                          <img
                            src={entryAvatar.image}
                            alt={entry.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {entry.name}
                      </span>
                      {entry.isCurrentUser && (
                        <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                          ({t.leaderboard.youBadge})
                        </span>
                      )}
                    </div>
                    <span className="font-mono-num text-sm font-bold text-slate-900 dark:text-slate-100 shrink-0">
                      {entry.score.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
