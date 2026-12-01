import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Globe, Play, Trophy, User } from 'lucide-react';
import { DailyView } from './components/DailyView';
import { GameArena } from './components/GameArena';
import { HomeArena } from './components/HomeArena';
import { LeaderboardView } from './components/LeaderboardView';
import { ProfileView } from './components/ProfileView';
import { RoundSummaryView } from './components/RoundSummary';
import { createDefaultProfile, getTodayDateKey } from './engine/progression';
import { translations } from './i18n/translations';
import {
  fetchLeaderboard,
  loadLocalProfiles,
  saveLocalProfiles,
  submitRoundScore,
  syncProfileToServer,
} from './services/storageService';
import { soundEngine } from './utils/sound';
import type {
  AppTab,
  Difficulty,
  GameMode,
  GamePhase,
  Language,
  LeaderboardEntry,
  PlayerProfile,
  RoundSummary,
} from './types/game';

export default function App() {
  const initialData = useMemo(() => loadLocalProfiles(), []);
  const [profiles, setProfiles] = useState<PlayerProfile[]>(initialData.profiles);
  const [activeProfileId, setActiveProfileId] = useState<string>(initialData.activeId);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
    [profiles, activeProfileId]
  );

  const [activeTab, setActiveTab] = useState<AppTab>('play');
  const [phase, setPhase] = useState<GamePhase>('IDLE');
  const [activeMode, setActiveMode] = useState<GameMode>('classic');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(
    activeProfile.preferredDifficulty
  );
  const [lastSummary, setLastSummary] = useState<RoundSummary | null>(null);
  const [topLeaders, setTopLeaders] = useState<LeaderboardEntry[]>([]);
  const [dailyLeaders, setDailyLeaders] = useState<LeaderboardEntry[]>([]);

  const lang: Language = activeProfile.preferredLanguage;
  const t = translations[lang];

  // Sync HTML dir, lang, dark class, and sound state
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', activeProfile.darkMode);
  }, [activeProfile.darkMode]);

  useEffect(() => {
    soundEngine.setEnabled(activeProfile.soundEnabled);
  }, [activeProfile.soundEnabled]);

  useEffect(() => {
    setSelectedDifficulty(activeProfile.preferredDifficulty);
  }, [activeProfile.id, activeProfile.preferredDifficulty]);

  // Load initial leaderboard previews
  const refreshLeaderboards = useCallback(async () => {
    const [allRows, dailyRows] = await Promise.all([
      fetchLeaderboard('all', activeProfile.id),
      fetchLeaderboard('daily', activeProfile.id),
    ]);
    setTopLeaders(allRows);
    setDailyLeaders(dailyRows);
  }, [activeProfile.id]);

  useEffect(() => {
    refreshLeaderboards();
  }, [refreshLeaderboards]);

  const updateActiveProfile = useCallback(
    (updater: (prev: PlayerProfile) => PlayerProfile) => {
      setProfiles((prevList) => {
        const nextList = prevList.map((p) => {
          if (p.id !== activeProfile.id) return p;
          const updated = updater(p);
          updated.updatedAt = new Date().toISOString();
          syncProfileToServer(updated);
          return updated;
        });
        saveLocalProfiles(nextList, activeProfile.id);
        return nextList;
      });
    },
    [activeProfile.id]
  );

  const handlePatchProfile = useCallback(
    (patch: Partial<PlayerProfile>) => {
      updateActiveProfile((prev) => ({ ...prev, ...patch }));
    },
    [updateActiveProfile]
  );

  const handleToggleLanguage = () => {
    soundEngine.playClick();
    const nextLang: Language = lang === 'en' ? 'ar' : 'en';
    handlePatchProfile({ preferredLanguage: nextLang });
  };

  const handleStartRound = (mode: GameMode) => {
    setActiveMode(mode);
    setLastSummary(null);
    setPhase('PLAYING');
  };

  const handleRoundFinish = useCallback(
    async (summary: RoundSummary) => {
      const todayKey = getTodayDateKey();
      let updatedProfileSnapshot: PlayerProfile | null = null;

      setProfiles((prevList) => {
        const nextList = prevList.map((p) => {
          if (p.id !== activeProfile.id) return p;

          const nextCategoryStats = { ...p.categoryStats };
          for (const item of summary.history) {
            const arch = item.puzzle.archetype;
            const current = nextCategoryStats[arch] ?? { solved: 0, attempted: 0 };
            nextCategoryStats[arch] = {
              solved: current.solved + (item.correct ? 1 : 0),
              attempted: current.attempted + 1,
            };
          }

          const alreadyCompletedToday = p.dailyCompletedDates.includes(todayKey);
          let nextDailyDates = p.dailyCompletedDates;
          let nextDailyStreak = p.dailyStreak;
          let nextLastDailyScore = p.lastDailyScore;

          if (summary.mode === 'daily') {
            nextLastDailyScore = Math.max(p.lastDailyScore, summary.score);
            if (!alreadyCompletedToday) {
              nextDailyDates = [...p.dailyCompletedDates, todayKey];
              // Check if yesterday was completed to maintain consecutive streak
              const yesterday = new Date();
              yesterday.setUTCDate(yesterday.getUTCDate() - 1);
              const yKey = `${yesterday.getUTCFullYear()}-${String(
                yesterday.getUTCMonth() + 1
              ).padStart(2, '0')}-${String(yesterday.getUTCDate()).padStart(2, '0')}`;
              nextDailyStreak = p.dailyCompletedDates.includes(yKey)
                ? p.dailyStreak + 1
                : 1;
            }
          }

          const updated: PlayerProfile = {
            ...p,
            xp: p.xp + summary.xpEarned,
            gamesPlayed: p.gamesPlayed + 1,
            bestScore: Math.max(p.bestScore, summary.score),
            bestScoreByDifficulty: {
              ...p.bestScoreByDifficulty,
              [summary.difficulty]: Math.max(
                p.bestScoreByDifficulty[summary.difficulty] ?? 0,
                summary.score
              ),
            },
            bestStreak: Math.max(p.bestStreak, summary.bestStreak),
            totalCorrect: p.totalCorrect + summary.correctCount,
            totalAnswered: p.totalAnswered + summary.totalCount,
            dailyCompletedDates: nextDailyDates,
            dailyStreak: nextDailyStreak,
            lastDailyScore: nextLastDailyScore,
            categoryStats: nextCategoryStats,
            updatedAt: new Date().toISOString(),
          };
          updatedProfileSnapshot = updated;
          return updated;
        });

        saveLocalProfiles(nextList, activeProfile.id);
        return nextList;
      });

      setLastSummary(summary);
      setPhase('SUMMARY');

      if (updatedProfileSnapshot) {
        const latestEntries = await submitRoundScore({
          profile: updatedProfileSnapshot,
          level: summary.newLevel,
          score: summary.score,
          difficulty: summary.mode === 'daily' ? 'daily' : summary.difficulty,
          accuracy: summary.accuracy,
          bestStreak: summary.bestStreak,
          solvedCount: summary.correctCount,
        });
        if (latestEntries.length > 0) {
          refreshLeaderboards();
        }
      }
    },
    [activeProfile.id, refreshLeaderboards]
  );

  const handleSwitchProfile = (id: string) => {
    setActiveProfileId(id);
    saveLocalProfiles(profiles, id);
  };

  const handleCreateProfile = (name: string) => {
    const created = createDefaultProfile(name, 'architect');
    created.preferredLanguage = lang;
    created.darkMode = activeProfile.darkMode;
    created.soundEnabled = activeProfile.soundEnabled;
    const nextList = [...profiles, created];
    setProfiles(nextList);
    setActiveProfileId(created.id);
    saveLocalProfiles(nextList, created.id);
    syncProfileToServer(created);
  };

  const navItems: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'play', label: t.nav.play, icon: Play },
    { id: 'daily', label: t.nav.daily, icon: Calendar },
    { id: 'leaderboard', label: t.nav.leaderboard, icon: Trophy },
    { id: 'profile', label: t.nav.profile, icon: User },
  ];

  const handleSelectTab = (tab: AppTab) => {
    soundEngine.playClick();
    setPhase('IDLE');
    setActiveTab(tab);
    if (tab === 'leaderboard' || tab === 'daily' || tab === 'play') {
      refreshLeaderboards();
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#f4f5f7] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 transition-colors">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 pt-safe bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              if (phase !== 'PLAYING') handleSelectTab('play');
            }}
            className="font-display font-extrabold text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            {t.appName}
          </button>

          {/* Zone 2: Desktop Single-Line Text Nav */}
          {phase !== 'PLAYING' && (
            <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-blue-600 dark:bg-blue-400" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Zone 3: Single Primary Utility Action (EN / العربية) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>{lang === 'en' ? 'العربية' : 'English'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        {phase === 'PLAYING' ? (
          <GameArena
            mode={activeMode}
            difficulty={selectedDifficulty}
            lang={lang}
            profile={activeProfile}
            onFinish={handleRoundFinish}
            onExit={() => setPhase('IDLE')}
          />
        ) : phase === 'SUMMARY' && lastSummary ? (
          <RoundSummaryView
            summary={lastSummary}
            profile={activeProfile}
            lang={lang}
            onPlayAgain={() => handleStartRound(lastSummary.mode)}
            onGoHome={() => {
              setPhase('IDLE');
              setActiveTab('play');
            }}
            onViewLeaderboard={() => {
              setPhase('IDLE');
              setActiveTab('leaderboard');
              refreshLeaderboards();
            }}
          />
        ) : activeTab === 'daily' ? (
          <DailyView
            lang={lang}
            profile={activeProfile}
            dailyLeaders={dailyLeaders}
            onStartDaily={() => handleStartRound('daily')}
          />
        ) : activeTab === 'leaderboard' ? (
          <LeaderboardView lang={lang} currentPlayerId={activeProfile.id} />
        ) : activeTab === 'profile' ? (
          <ProfileView
            lang={lang}
            profile={activeProfile}
            allProfiles={profiles}
            onUpdateProfile={handlePatchProfile}
            onSwitchProfile={handleSwitchProfile}
            onCreateProfile={handleCreateProfile}
            onChangeLanguage={(nextLang) =>
              handlePatchProfile({ preferredLanguage: nextLang })
            }
          />
        ) : (
          <HomeArena
            lang={lang}
            profile={activeProfile}
            selectedDifficulty={selectedDifficulty}
            onSelectDifficulty={(tier) => {
              setSelectedDifficulty(tier);
              handlePatchProfile({ preferredDifficulty: tier });
            }}
            onStartClassic={() => handleStartRound('classic')}
            onStartDaily={() => handleStartRound('daily')}
            onOpenLeaderboard={() => handleSelectTab('leaderboard')}
            onOpenProfile={() => handleSelectTab('profile')}
            topLeaders={topLeaders}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Hidden during active 60s gameplay and on md+ desktop) */}
      {phase !== 'PLAYING' && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe">
          <div className="grid grid-cols-4 items-center h-14">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id && phase === 'IDLE';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
