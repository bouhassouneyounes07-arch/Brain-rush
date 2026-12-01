export type Language = 'en' | 'ar';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameMode = 'classic' | 'daily';
export type AppTab = 'play' | 'daily' | 'leaderboard' | 'profile';
export type GamePhase = 'IDLE' | 'PLAYING' | 'SUMMARY';

export type PuzzleArchetype =
  | 'matrix'
  | 'scale'
  | 'rotation'
  | 'sequence'
  | 'grid_count'
  | 'concept';

export type ShapeKind = 'circle' | 'triangle' | 'square' | 'diamond' | 'hex';
export type FillKind = 'solid' | 'outline' | 'striped';

export interface MatrixCell {
  shape: ShapeKind;
  fill: FillKind;
  color: 'cobalt' | 'amber' | 'emerald' | 'coral';
  rotation: number; // 0, 90, 180, 270
  count: number; // 1, 2, 3
}

export interface ScaleToken {
  shape: 'cube' | 'orb' | 'prism';
  color: 'cobalt' | 'amber' | 'emerald';
}

export interface ScaleEquation {
  terms: { token: ScaleToken; coefficient: number }[];
  result?: number; // undefined for the target question row
}

export interface RotationGrid {
  size: 3 | 4;
  cells: number[]; // 0 = empty, 1 = filled, 2 = anchor
}

export interface CountGridItem {
  shape: ShapeKind;
  fill: FillKind;
  color: 'cobalt' | 'amber' | 'emerald' | 'coral';
}

export type PuzzleVisual =
  | {
      kind: 'matrix';
      size: 2 | 3;
      cells: (MatrixCell | null)[]; // null is the '?' missing cell
    }
  | {
      kind: 'scale';
      equations: ScaleEquation[];
    }
  | {
      kind: 'rotation';
      target: RotationGrid;
      angleLabel: { en: string; ar: string };
    }
  | {
      kind: 'sequence';
      items: (number | string | null)[]; // null is '?'
    }
  | {
      kind: 'grid_count';
      size: 3 | 4;
      items: CountGridItem[];
    }
  | {
      kind: 'concept';
      badge: { en: string; ar: string };
      clueTitle: { en: string; ar: string };
      clueFormula?: { en: string; ar: string };
    };

export interface PuzzleChoice {
  id: string;
  label?: { en: string; ar: string };
  matrixCell?: MatrixCell;
  rotationGrid?: RotationGrid;
  isCorrect: boolean;
}

export interface Puzzle {
  id: string;
  archetype: PuzzleArchetype;
  categoryLabel: { en: string; ar: string };
  prompt: { en: string; ar: string };
  visual: PuzzleVisual;
  choices: PuzzleChoice[];
  explanation: { en: string; ar: string };
}

export interface AvatarOption {
  id: string;
  name: { en: string; ar: string };
  image?: string;
  accent: string;
}

export interface CategoryStats {
  solved: number;
  attempted: number;
}

export interface PlayerProfile {
  id: string;
  name: string;
  avatarId: string;
  xp: number;
  gamesPlayed: number;
  bestScore: number;
  bestScoreByDifficulty: Record<Difficulty, number>;
  bestStreak: number;
  totalCorrect: number;
  totalAnswered: number;
  dailyCompletedDates: string[]; // YYYY-MM-DD
  dailyStreak: number;
  lastDailyScore: number;
  categoryStats: Record<PuzzleArchetype, CategoryStats>;
  preferredLanguage: Language;
  preferredDifficulty: Difficulty;
  soundEnabled: boolean;
  darkMode: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardEntry {
  id: string;
  playerId: string;
  name: string;
  avatarId: string;
  score: number;
  xp: number;
  level: number;
  difficulty: Difficulty | 'daily';
  accuracy: number;
  bestStreak: number;
  solvedCount: number;
  date: string;
  isCurrentUser?: boolean;
}

export interface RoundHistoryItem {
  puzzle: Puzzle;
  selectedChoiceId: string;
  correct: boolean;
  pointsEarned: number;
  timeTakenMs: number;
}

export interface RoundSummary {
  mode: GameMode;
  difficulty: Difficulty;
  score: number;
  xpEarned: number;
  correctCount: number;
  totalCount: number;
  accuracy: number;
  bestStreak: number;
  previousLevel: number;
  newLevel: number;
  isNewBest: boolean;
  dailyCompleted: boolean;
  history: RoundHistoryItem[];
}
