// Gamification store: badges, streaks, daily missions, eco tips

// ── Badges ──

export interface BadgeDef {
  id: string;
  emoji: string;
  name: string;
  description: string;
  check: (stats: PlayerStats) => boolean;
}

export interface PlayerStats {
  totalPoints: number;
  quizzesCompleted: number;
  challengesApproved: number;
  streakCount: number;
}

export const ALL_BADGES: BadgeDef[] = [
  { id: 'first-steps', emoji: '🌱', name: 'First Steps', description: 'Start your eco journey', check: () => true },
  { id: 'quiz-master', emoji: '🧠', name: 'Quiz Master', description: 'Complete 3 quizzes', check: (s) => s.quizzesCompleted >= 3 },
  { id: 'quiz-expert', emoji: '🎯', name: 'Quiz Expert', description: 'Complete 5 quizzes', check: (s) => s.quizzesCompleted >= 5 },
  { id: 'water-saver', emoji: '💧', name: 'Water Saver', description: 'Get 3 challenges approved', check: (s) => s.challengesApproved >= 3 },
  { id: 'eco-hero', emoji: '🌍', name: 'Eco Hero', description: 'Earn 100 eco-points', check: (s) => s.totalPoints >= 100 },
  { id: 'green-champion', emoji: '⚡', name: 'Green Champion', description: 'Earn 500 eco-points', check: (s) => s.totalPoints >= 500 },
];

const BADGES_KEY = 'ecolearn_badges';
const QUIZZES_KEY = 'ecolearn_quizzes_completed';

export function getUnlockedBadges(studentName: string): string[] {
  try {
    const data = localStorage.getItem(`${BADGES_KEY}_${studentName.toLowerCase()}`);
    return data ? JSON.parse(data) : ['first-steps'];
  } catch { return ['first-steps']; }
}

export function saveUnlockedBadges(studentName: string, badges: string[]) {
  localStorage.setItem(`${BADGES_KEY}_${studentName.toLowerCase()}`, JSON.stringify(badges));
}

export function getQuizzesCompleted(studentName: string): number {
  try {
    return parseInt(localStorage.getItem(`${QUIZZES_KEY}_${studentName.toLowerCase()}`) || '0', 10);
  } catch { return 0; }
}

export function incrementQuizzes(studentName: string): number {
  const count = getQuizzesCompleted(studentName) + 1;
  localStorage.setItem(`${QUIZZES_KEY}_${studentName.toLowerCase()}`, String(count));
  return count;
}

/** Check all badges and return newly unlocked ones */
export function checkAndUnlockBadges(studentName: string, stats: PlayerStats): string[] {
  const current = getUnlockedBadges(studentName);
  const newlyUnlocked: string[] = [];
  ALL_BADGES.forEach((b) => {
    if (!current.includes(b.id) && b.check(stats)) {
      current.push(b.id);
      newlyUnlocked.push(b.id);
    }
  });
  if (newlyUnlocked.length > 0) saveUnlockedBadges(studentName, current);
  return newlyUnlocked;
}

// ── Streak ──

const STREAK_KEY = 'ecolearn_streak';

interface StreakData {
  lastActiveDate: string; // YYYY-MM-DD
  streakCount: number;
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function getStreakData(studentName: string): StreakData {
  try {
    const raw = localStorage.getItem(`${STREAK_KEY}_${studentName.toLowerCase()}`);
    return raw ? JSON.parse(raw) : { lastActiveDate: '', streakCount: 0 };
  } catch { return { lastActiveDate: '', streakCount: 0 }; }
}

function saveStreakData(studentName: string, data: StreakData) {
  localStorage.setItem(`${STREAK_KEY}_${studentName.toLowerCase()}`, JSON.stringify(data));
}

/** Call on any activity. Returns { streakCount, increased } */
export function recordActivity(studentName: string): { streakCount: number; increased: boolean } {
  const data = getStreakData(studentName);
  const today = todayStr();

  if (data.lastActiveDate === today) {
    return { streakCount: data.streakCount, increased: false };
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  let newStreak: number;
  if (data.lastActiveDate === yesterdayStr) {
    newStreak = data.streakCount + 1;
  } else if (data.lastActiveDate === '') {
    newStreak = 1;
  } else {
    newStreak = 1; // reset
  }

  saveStreakData(studentName, { lastActiveDate: today, streakCount: newStreak });
  return { streakCount: newStreak, increased: true };
}

export function getStreak(studentName: string): number {
  const data = getStreakData(studentName);
  const today = todayStr();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayS = yesterday.toISOString().slice(0, 10);

  if (data.lastActiveDate === today || data.lastActiveDate === yesterdayS) {
    return data.streakCount;
  }
  return 0; // expired
}

// ── Daily Missions ──

const MISSIONS_KEY = 'ecolearn_daily_missions';

export interface DailyMission {
  id: number;
  text: string;
  completed: boolean;
  points: number;
}

const MISSION_POOL = [
  'Save 10 liters of water today',
  'Turn off tap while brushing teeth',
  'Reuse water for watering plants',
  'Take a bucket bath instead of shower',
  'Fix a leaking tap at home',
  'Collect rainwater in a container',
  'Remind a friend to save water',
  'Use a mug instead of running tap',
  'Check for dripping faucets at home',
  'Avoid wasting water during meals',
];

function getDailyMissionsRaw(studentName: string): { date: string; missions: DailyMission[] } | null {
  try {
    const raw = localStorage.getItem(`${MISSIONS_KEY}_${studentName.toLowerCase()}`);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function getDailyMissions(studentName: string): DailyMission[] {
  const today = todayStr();
  const stored = getDailyMissionsRaw(studentName);
  if (stored && stored.date === today) return stored.missions;

  // Generate 3 random missions for today
  const shuffled = [...MISSION_POOL].sort(() => Math.random() - 0.5);
  const missions: DailyMission[] = shuffled.slice(0, 3).map((text, i) => ({
    id: i,
    text,
    completed: false,
    points: 3,
  }));
  localStorage.setItem(`${MISSIONS_KEY}_${studentName.toLowerCase()}`, JSON.stringify({ date: today, missions }));
  return missions;
}

export function completeMission(studentName: string, missionId: number): DailyMission[] {
  const today = todayStr();
  const stored = getDailyMissionsRaw(studentName);
  if (!stored || stored.date !== today) return getDailyMissions(studentName);

  stored.missions = stored.missions.map((m) =>
    m.id === missionId ? { ...m, completed: true } : m
  );
  localStorage.setItem(`${MISSIONS_KEY}_${studentName.toLowerCase()}`, JSON.stringify(stored));
  return stored.missions;
}

// ── Eco Tips ──

const ECO_TIPS = [
  '💧 Turn off the tap while brushing to save up to 6 liters of water per minute.',
  '💧 A dripping faucet can waste over 3,000 liters of water per year. Fix leaks promptly!',
  '💧 Collect rainwater for gardening – it\'s free and plants love it!',
  '💧 Taking a 5-minute shower instead of a bath saves about 50 liters of water.',
  '💧 Use a bucket and mug instead of a running hose to wash your car – saves 150+ liters!',
  '💧 Water your garden early morning or late evening to reduce evaporation by up to 50%.',
  '💧 Reuse water from washing vegetables to water your houseplants.',
  '💧 A full load of laundry uses water more efficiently than multiple small loads.',
  '💧 Install aerators on faucets to reduce water flow by 50% without losing pressure.',
  '💧 One glass of clean water takes 2 liters of water to produce – don\'t waste it!',
];

export function getDailyEcoTip(): string {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return ECO_TIPS[dayOfYear % ECO_TIPS.length];
}
