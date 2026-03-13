// ─── Probe Cards ─────────────────────────────────────────────────────────────
export interface ProbeCardData {
  id: string;
  title: string;
  tag: string;
  questionCount: number;
  avgScore: number;
  synced: number;    // how many users completed it
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  questionIds: number[];
}

export const probeCards: ProbeCardData[] = [
  {
    id: 'cpu-fundamentals',
    title: 'CPU FUNDAMENTALS',
    tag: 'COMPUTING',
    questionCount: 3,
    avgScore: 72.4,
    synced: 1847,
    difficulty: 'EASY',
    questionIds: [1, 5, 10],
  },
  {
    id: 'python-syntax',
    title: 'PYTHON SYNTAX',
    tag: 'PROGRAMMING',
    questionCount: 4,
    avgScore: 68.9,
    synced: 2341,
    difficulty: 'MEDIUM',
    questionIds: [3, 6, 12, 2],
  },
  {
    id: 'oop-matrix',
    title: 'OOP MATRIX',
    tag: 'CONCEPTS',
    questionCount: 3,
    avgScore: 61.2,
    synced: 978,
    difficulty: 'HARD',
    questionIds: [7, 8, 11],
  },
  {
    id: 'logic-gates',
    title: 'LOGIC GATES',
    tag: 'LOGIC',
    questionCount: 3,
    avgScore: 55.7,
    synced: 1203,
    difficulty: 'HARD',
    questionIds: [9, 13, 4],
  },
];

// ─── Leaderboard ─────────────────────────────────────────────────────────────
export interface LeaderEntry {
  rank: number;
  handle: string;
  score: number;     // percentage
  streak: number;
  avatarSeed: string;
}

export const leaderboard: LeaderEntry[] = [
  { rank: 1, handle: 'VoidWalker',   score: 98.7, streak: 34, avatarSeed: 'voidwalker'   },
  { rank: 2, handle: 'NeuralGhost',  score: 95.2, streak: 21, avatarSeed: 'neuralghost'  },
  { rank: 3, handle: 'ByteCrusher',  score: 91.8, streak: 18, avatarSeed: 'bytecrusher'  },
  { rank: 4, handle: 'DataViper',    score: 89.4, streak: 12, avatarSeed: 'dataviper'    },
  { rank: 5, handle: 'CodeSpectre',  score: 87.1, streak: 9,  avatarSeed: 'codespectre'  },
];

// ─── Mock User Stats (locked / not logged in) ─────────────────────────────────
export const mockUserStats = {
  score:   'LOCKED',
  streak:  'LOCKED',
  rank:    'LOCKED',
  probes:  'LOCKED',
};
