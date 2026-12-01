import { createDefaultProfile } from '../engine/progression';
import type { Difficulty, LeaderboardEntry, PlayerProfile } from '../types/game';

const PROFILES_KEY = 'brainrush_profiles_v1';
const ACTIVE_ID_KEY = 'brainrush_active_profile_id_v1';

export function loadLocalProfiles(): { profiles: PlayerProfile[]; activeId: string } {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    const savedActive = localStorage.getItem(ACTIVE_ID_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlayerProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const activeId =
          savedActive && parsed.some((p) => p.id === savedActive) ? savedActive : parsed[0].id;
        return { profiles: parsed, activeId };
      }
    }
  } catch {
    // ignore storage errors
  }
  const initial = createDefaultProfile('Alex', 'strategist');
  saveLocalProfiles([initial], initial.id);
  return { profiles: [initial], activeId: initial.id };
}

export function saveLocalProfiles(profiles: PlayerProfile[], activeId: string): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    localStorage.setItem(ACTIVE_ID_KEY, activeId);
  } catch {
    // ignore quota errors
  }
}

export async function syncProfileToServer(profile: PlayerProfile): Promise<void> {
  try {
    await fetch(`/api/profiles/${encodeURIComponent(profile.id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
  } catch {
    // offline graceful fallback
  }
}

export async function fetchLeaderboard(
  difficulty: Difficulty | 'daily' | 'all',
  currentPlayerId: string
): Promise<LeaderboardEntry[]> {
  try {
    const res = await fetch(`/api/leaderboard?difficulty=${encodeURIComponent(difficulty)}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { entries: LeaderboardEntry[] };
    return (data.entries || []).map((entry) => ({
      ...entry,
      isCurrentUser: entry.playerId === currentPlayerId,
    }));
  } catch {
    return [];
  }
}

export async function submitRoundScore(payload: {
  profile: PlayerProfile;
  level: number;
  score: number;
  difficulty: Difficulty | 'daily';
  accuracy: number;
  bestStreak: number;
  solvedCount: number;
}): Promise<LeaderboardEntry[]> {
  try {
    const res = await fetch('/api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: payload.profile.id,
        name: payload.profile.name,
        avatarId: payload.profile.avatarId,
        score: payload.score,
        xp: payload.profile.xp,
        level: payload.level,
        difficulty: payload.difficulty,
        accuracy: payload.accuracy,
        bestStreak: payload.bestStreak,
        solvedCount: payload.solvedCount,
        profile: payload.profile,
      }),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { entries: LeaderboardEntry[] };
    return (data.entries || []).map((entry) => ({
      ...entry,
      isCurrentUser: entry.playerId === payload.profile.id,
    }));
  } catch {
    return [];
  }
}
