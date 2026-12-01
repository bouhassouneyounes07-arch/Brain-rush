import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'brainrush-db.json');

interface LeaderboardRecord {
  id: string;
  playerId: string;
  name: string;
  avatarId: string;
  score: number;
  xp: number;
  level: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'daily';
  accuracy: number;
  bestStreak: number;
  solvedCount: number;
  date: string;
}

interface StoredDb {
  profiles: Record<string, unknown>;
  leaderboard: LeaderboardRecord[];
}

function getTodayUtc(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(
    now.getUTCDate()
  ).padStart(2, '0')}`;
}

function createInitialDb(): StoredDb {
  const today = getTodayUtc();
  const seedEntries: LeaderboardRecord[] = [
    {
      id: 'seed_1',
      playerId: 'npc_tariq',
      name: 'Tariq Al-Mansoor',
      avatarId: 'architect',
      score: 2840,
      xp: 4620,
      level: 10,
      difficulty: 'hard',
      accuracy: 93,
      bestStreak: 9,
      solvedCount: 13,
      date: today,
    },
    {
      id: 'seed_2',
      playerId: 'npc_layla',
      name: 'ليلى حداد',
      avatarId: 'strategist',
      score: 2590,
      xp: 3980,
      level: 9,
      difficulty: 'daily',
      accuracy: 92,
      bestStreak: 8,
      solvedCount: 12,
      date: today,
    },
    {
      id: 'seed_3',
      playerId: 'npc_elena',
      name: 'Elena Vance',
      avatarId: 'decoder',
      score: 2310,
      xp: 3250,
      level: 8,
      difficulty: 'medium',
      accuracy: 88,
      bestStreak: 7,
      solvedCount: 12,
      date: today,
    },
    {
      id: 'seed_4',
      playerId: 'npc_omar',
      name: 'عمر الزهراني',
      avatarId: 'navigator',
      score: 2140,
      xp: 2890,
      level: 7,
      difficulty: 'daily',
      accuracy: 85,
      bestStreak: 6,
      solvedCount: 11,
      date: today,
    },
    {
      id: 'seed_5',
      playerId: 'npc_marcus',
      name: 'Marcus Chen',
      avatarId: 'strategist',
      score: 1920,
      xp: 2150,
      level: 6,
      difficulty: 'medium',
      accuracy: 84,
      bestStreak: 6,
      solvedCount: 10,
      date: today,
    },
    {
      id: 'seed_6',
      playerId: 'npc_nora',
      name: 'نورة السعيد',
      avatarId: 'decoder',
      score: 1760,
      xp: 1740,
      level: 5,
      difficulty: 'easy',
      accuracy: 91,
      bestStreak: 7,
      solvedCount: 11,
      date: today,
    },
    {
      id: 'seed_7',
      playerId: 'npc_julian',
      name: 'Julian Brooks',
      avatarId: 'architect',
      score: 1580,
      xp: 1320,
      level: 4,
      difficulty: 'hard',
      accuracy: 78,
      bestStreak: 4,
      solvedCount: 8,
      date: today,
    },
    {
      id: 'seed_8',
      playerId: 'npc_sara',
      name: 'سارة القحطاني',
      avatarId: 'navigator',
      score: 1340,
      xp: 980,
      level: 3,
      difficulty: 'easy',
      accuracy: 82,
      bestStreak: 5,
      solvedCount: 9,
      date: today,
    },
  ];

  return {
    profiles: {},
    leaderboard: seedEntries,
  };
}

function readDb(): StoredDb {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = createInitialDb();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoredDb;
    if (!Array.isArray(parsed.leaderboard)) parsed.leaderboard = [];
    if (!parsed.profiles || typeof parsed.profiles !== 'object') parsed.profiles = {};
    return parsed;
  } catch {
    return createInitialDb();
  }
}

function writeDb(db: StoredDb): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist DB:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  app.get('/api/leaderboard', (req, res) => {
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty : 'all';
    const db = readDb();
    let entries = [...db.leaderboard];
    if (difficulty !== 'all') {
      entries = entries.filter((e) => e.difficulty === difficulty);
    }
    entries.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
    res.json({ entries: entries.slice(0, 50) });
  });

  app.post('/api/scores', (req, res) => {
    const body = req.body as Partial<LeaderboardRecord> & { profile?: Record<string, unknown> };
    if (!body || typeof body.playerId !== 'string' || typeof body.score !== 'number') {
      res.status(400).json({ error: 'Invalid score payload' });
      return;
    }

    const db = readDb();
    if (body.profile && typeof body.profile === 'object') {
      db.profiles[body.playerId] = body.profile;
    }

    const allowedDiff = ['easy', 'medium', 'hard', 'daily'];
    const difficulty = allowedDiff.includes(String(body.difficulty))
      ? (body.difficulty as LeaderboardRecord['difficulty'])
      : 'medium';

    const record: LeaderboardRecord = {
      id: `sc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      playerId: body.playerId.slice(0, 64),
      name: String(body.name || 'Player').trim().slice(0, 32) || 'Player',
      avatarId: String(body.avatarId || 'strategist').slice(0, 32),
      score: Math.max(0, Math.min(999999, Math.round(body.score))),
      xp: Math.max(0, Math.round(Number(body.xp) || 0)),
      level: Math.max(1, Math.round(Number(body.level) || 1)),
      difficulty,
      accuracy: Math.max(0, Math.min(100, Math.round(Number(body.accuracy) || 0))),
      bestStreak: Math.max(0, Math.round(Number(body.bestStreak) || 0)),
      solvedCount: Math.max(0, Math.round(Number(body.solvedCount) || 0)),
      date: getTodayUtc(),
    };

    // Keep highest score per player+difficulty OR allow multiple top runs if higher
    const existingIdx = db.leaderboard.findIndex(
      (e) => e.playerId === record.playerId && e.difficulty === record.difficulty
    );
    if (existingIdx >= 0) {
      if (record.score >= db.leaderboard[existingIdx].score) {
        db.leaderboard[existingIdx] = record;
      } else {
        // Still update display name/avatar/level on existing leaderboard row
        db.leaderboard[existingIdx].name = record.name;
        db.leaderboard[existingIdx].avatarId = record.avatarId;
        db.leaderboard[existingIdx].xp = record.xp;
        db.leaderboard[existingIdx].level = record.level;
      }
    } else {
      db.leaderboard.push(record);
    }

    db.leaderboard.sort((a, b) => b.score - a.score);
    db.leaderboard = db.leaderboard.slice(0, 120);
    writeDb(db);

    res.json({ saved: true, entries: db.leaderboard.slice(0, 50) });
  });

  app.get('/api/profiles/:id', (req, res) => {
    const db = readDb();
    const profile = db.profiles[req.params.id];
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    res.json({ profile });
  });

  app.put('/api/profiles/:id', (req, res) => {
    const profile = req.body as Record<string, unknown>;
    if (!profile || typeof profile !== 'object') {
      res.status(400).json({ error: 'Invalid profile' });
      return;
    }
    const db = readDb();
    db.profiles[req.params.id] = profile;

    // Sync name/avatar on any leaderboard entries owned by this player
    const name = typeof profile.name === 'string' ? profile.name.trim().slice(0, 32) : undefined;
    const avatarId = typeof profile.avatarId === 'string' ? profile.avatarId : undefined;
    for (const row of db.leaderboard) {
      if (row.playerId === req.params.id) {
        if (name) row.name = name;
        if (avatarId) row.avatarId = avatarId;
      }
    }

    writeDb(db);
    res.json({ saved: true, profile });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BRAIN RUSH server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
