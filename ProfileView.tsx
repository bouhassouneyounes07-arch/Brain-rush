import React, { useState } from 'react';
import { Check, Moon, Plus, Sun, UserPlus, Volume2, VolumeX } from 'lucide-react';
import { AVATARS, getAvatarById, getLevelFromXp } from '../engine/progression';
import { getRankTitle, translations } from '../i18n/translations';
import { soundEngine } from '../utils/sound';
import type { Language, PlayerProfile, PuzzleArchetype } from '../types/game';

interface ProfileViewProps {
  lang: Language;
  profile: PlayerProfile;
  allProfiles: PlayerProfile[];
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
  onSwitchProfile: (id: string) => void;
  onCreateProfile: (name: string) => void;
  onChangeLanguage: (lang: Language) => void;
}

const ARCHETYPES: PuzzleArchetype[] = [
  'matrix',
  'scale',
  'rotation',
  'sequence',
  'grid_count',
  'concept',
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  lang,
  profile,
  allProfiles,
  onUpdateProfile,
  onSwitchProfile,
  onCreateProfile,
  onChangeLanguage,
}) => {
  const t = translations[lang];
  const [nameInput, setNameInput] = useState(profile.name);
  const [savedToast, setSavedToast] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  const lvlInfo = getLevelFromXp(profile.xp);
  const activeAvatar = getAvatarById(profile.avatarId);
  const accuracy =
    profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : 0;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    soundEngine.playClick();
    onUpdateProfile({ name: trimmed.slice(0, 28) });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  const handleCreateNew = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProfileName.trim();
    if (!trimmed) return;
    soundEngine.playClick();
    onCreateProfile(trimmed.slice(0, 28));
    setNewProfileName('');
    setShowNewForm(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12 space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white">
          {t.profile.title}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {t.profile.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Identity & Settings Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Identity Card */}
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                {activeAvatar.image && (
                  <img
                    src={activeAvatar.image}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display font-bold text-xl text-slate-900 dark:text-white truncate">
                  {profile.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.summary.levelLabel} {lvlInfo.level} · {getRankTitle(lvlInfo.level, lang)}
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{ width: `${lvlInfo.progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Name Form */}
            <form onSubmit={handleSaveName} className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t.profile.editName}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={nameInput}
                  maxLength={28}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
                >
                  {savedToast ? <Check className="w-4 h-4" /> : null}
                  <span>{savedToast ? t.profile.savedToast : t.profile.saveProfile}</span>
                </button>
              </div>
            </form>

            {/* Avatar Selector */}
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2.5">
                {t.profile.chooseAvatar}
              </div>
              <div className="grid grid-cols-4 gap-3">
                {AVATARS.map((av) => {
                  const selected = av.id === profile.avatarId;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateProfile({ avatarId: av.id });
                      }}
                      className={`group rounded-2xl p-1.5 border-2 transition-all text-center ${
                        selected
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                        {av.image && (
                          <img
                            src={av.image}
                            alt={av.name[lang]}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="text-[11px] font-medium text-slate-700 dark:text-slate-300 mt-1.5 truncate">
                        {av.name[lang]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Preferences */}
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              {t.profile.preferences}
            </h2>

            <div className="flex items-center justify-between gap-4 py-2">
              <div className="flex items-center gap-3">
                {profile.soundEnabled ? (
                  <Volume2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                ) : (
                  <VolumeX className="w-5 h-5 text-slate-400" />
                )}
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.profile.soundEffects}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t.profile.soundDesc}
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.soundEnabled}
                onClick={() => {
                  const next = !profile.soundEnabled;
                  soundEngine.setEnabled(next);
                  if (next) soundEngine.playClick();
                  onUpdateProfile({ soundEnabled: next });
                }}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                  profile.soundEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    profile.soundEnabled
                      ? lang === 'ar'
                        ? '-translate-x-5'
                        : 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                {profile.darkMode ? (
                  <Moon className="w-5 h-5 text-amber-400" />
                ) : (
                  <Sun className="w-5 h-5 text-amber-500" />
                )}
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.profile.darkTheme}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t.profile.darkDesc}
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.darkMode}
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateProfile({ darkMode: !profile.darkMode });
                }}
                className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                  profile.darkMode ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    profile.darkMode
                      ? lang === 'ar'
                        ? '-translate-x-5'
                        : 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.profile.languagePref}
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onChangeLanguage('en');
                  }}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                    lang === 'en'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onChangeLanguage('ar');
                  }}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                    lang === 'ar'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  العربية
                </button>
              </div>
            </div>
          </section>

          {/* Saved Profiles Switcher */}
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {t.profile.switchProfile}
              </h2>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowNewForm((v) => !v);
                }}
                className="min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.profile.newProfileBtn}</span>
              </button>
            </div>

            {showNewForm && (
              <form onSubmit={handleCreateNew} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newProfileName}
                  maxLength={28}
                  placeholder={t.profile.newProfilePlaceholder}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  className="flex-1 min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{t.profile.createBtn}</span>
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {allProfiles.map((p) => {
                const isCurrent = p.id === profile.id;
                const pAv = getAvatarById(p.avatarId);
                const pLvl = getLevelFromXp(p.xp).level;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSwitchProfile(p.id);
                      setNameInput(p.name);
                    }}
                    className={`flex items-center gap-3 p-3 rounded-2xl border text-start transition-colors ${
                      isCurrent
                        ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                      {pAv.image && (
                        <img
                          src={pAv.image}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                        {t.summary.levelLabel} {pLvl} · {p.bestScore}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Career Stats & Mastery Column */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white mb-4">
              {t.profile.statsTitle}
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.profile.totalXp}
                </div>
                <div className="font-mono-num font-bold text-xl text-blue-600 dark:text-blue-400 mt-1">
                  {profile.xp.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.profile.bestScore}
                </div>
                <div className="font-mono-num font-bold text-xl text-slate-900 dark:text-white mt-1">
                  {profile.bestScore.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.profile.roundsPlayed}
                </div>
                <div className="font-mono-num font-bold text-xl text-slate-900 dark:text-white mt-1">
                  {profile.gamesPlayed}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.profile.accuracy}
                </div>
                <div className="font-mono-num font-bold text-xl text-emerald-600 dark:text-emerald-400 mt-1">
                  {accuracy}%
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.profile.bestStreak}
                </div>
                <div className="font-mono-num font-bold text-xl text-amber-600 dark:text-amber-400 mt-1">
                  {profile.bestStreak}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t.profile.dailyStreak}
                </div>
                <div className="font-mono-num font-bold text-xl text-slate-900 dark:text-white mt-1">
                  {profile.dailyStreak}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white mb-4">
              {t.profile.masteryTitle}
            </h2>
            <div className="space-y-3.5">
              {ARCHETYPES.map((arch) => {
                const st = profile.categoryStats[arch] ?? { solved: 0, attempted: 0 };
                const pct = st.attempted > 0 ? Math.round((st.solved / st.attempted) * 100) : 0;
                return (
                  <div key={arch}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {t.archetypes[arch]}
                      </span>
                      <span className="font-mono-num text-slate-500 dark:text-slate-400">
                        {st.solved}/{st.attempted} {t.profile.solvedLabel} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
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
