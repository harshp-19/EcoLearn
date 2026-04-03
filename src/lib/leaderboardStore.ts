// Leaderboard store: global, friends, weekly reset

const LEADERBOARD_KEY = 'ecolearn_leaderboard';
const FRIENDS_KEY = 'ecolearn_friends';
const WEEKLY_KEY = 'ecolearn_weekly';

export interface LeaderboardEntry {
  userId: string;
  name: string;
  avatar: string;
  points: number;
  weeklyPoints: number;
  previousRank?: number;
}

export interface FriendsList {
  friends: string[]; // userIds
}

// Seed some fake users for the leaderboard
const SEED_USERS: LeaderboardEntry[] = [
  { userId: 'seed-1', name: 'Arjun Patel', avatar: '', points: 245, weeklyPoints: 45 },
  { userId: 'seed-2', name: 'Jiya Mehta', avatar: '', points: 189, weeklyPoints: 32 },
  { userId: 'seed-3', name: 'Rohan Kumar', avatar: '', points: 156, weeklyPoints: 28 },
  { userId: 'seed-4', name: 'Riya Singh', avatar: '', points: 132, weeklyPoints: 20 },
  { userId: 'seed-5', name: 'Meera Nair', avatar: '', points: 98, weeklyPoints: 15 },
  { userId: 'seed-6', name: 'Vikram Das', avatar: '', points: 87, weeklyPoints: 12 },
  { userId: 'seed-7', name: 'Ananya Gupta', avatar: '', points: 76, weeklyPoints: 10 },
  { userId: 'seed-8', name: 'Karan Joshi', avatar: '', points: 65, weeklyPoints: 8 },
  { userId: 'seed-9', name: 'Priya Sharma', avatar: '', points: 52, weeklyPoints: 5 },
  { userId: 'seed-10', name: 'Aditya Verma', avatar: '', points: 41, weeklyPoints: 3 },
];

function getWeekStart(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day;
  return new Date(d.setDate(diff)).toISOString().slice(0, 10);
}

function getStoredData(): { entries: LeaderboardEntry[]; weekStart: string } {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { entries: [...SEED_USERS], weekStart: getWeekStart() };
}

function saveData(entries: LeaderboardEntry[], weekStart: string) {
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify({ entries, weekStart }));
}

function maybeResetWeekly(data: { entries: LeaderboardEntry[]; weekStart: string }) {
  const currentWeek = getWeekStart();
  if (data.weekStart !== currentWeek) {
    // Store previous ranks before reset
    const sorted = [...data.entries].sort((a, b) => b.points - a.points);
    sorted.forEach((e, i) => { e.previousRank = i + 1; });
    // Reset weekly points
    data.entries.forEach(e => { e.weeklyPoints = 0; });
    data.weekStart = currentWeek;
    saveData(data.entries, data.weekStart);
  }
  return data;
}

export function getGlobalLeaderboard(currentUserId: string, currentName: string, currentPoints: number, currentAvatar: string): LeaderboardEntry[] {
  let data = getStoredData();
  data = maybeResetWeekly(data);

  // Upsert current user
  const idx = data.entries.findIndex(e => e.userId === currentUserId);
  if (idx >= 0) {
    data.entries[idx].points = currentPoints;
    data.entries[idx].name = currentName;
    data.entries[idx].avatar = currentAvatar;
  } else {
    data.entries.push({ userId: currentUserId, name: currentName, avatar: currentAvatar, points: currentPoints, weeklyPoints: 0 });
  }

  saveData(data.entries, data.weekStart);
  return [...data.entries].sort((a, b) => b.points - a.points);
}

export function getWeeklyLeaderboard(currentUserId: string, currentName: string, currentPoints: number, currentAvatar: string): LeaderboardEntry[] {
  const all = getGlobalLeaderboard(currentUserId, currentName, currentPoints, currentAvatar);
  return [...all].sort((a, b) => b.weeklyPoints - a.weeklyPoints);
}

// Friends
function getFriendsData(userId: string): FriendsList {
  try {
    const raw = localStorage.getItem(`${FRIENDS_KEY}_${userId}`);
    return raw ? JSON.parse(raw) : { friends: [] };
  } catch {
    return { friends: [] };
  }
}

function saveFriendsData(userId: string, data: FriendsList) {
  localStorage.setItem(`${FRIENDS_KEY}_${userId}`, JSON.stringify(data));
}

export function getFriends(userId: string): string[] {
  return getFriendsData(userId).friends;
}

export function addFriend(userId: string, friendId: string): boolean {
  const data = getFriendsData(userId);
  if (data.friends.includes(friendId)) return false;
  data.friends.push(friendId);
  saveFriendsData(userId, data);
  return true;
}

export function removeFriend(userId: string, friendId: string) {
  const data = getFriendsData(userId);
  data.friends = data.friends.filter(f => f !== friendId);
  saveFriendsData(userId, data);
}

export function getFriendsLeaderboard(userId: string, currentUserId: string, currentName: string, currentPoints: number, currentAvatar: string): LeaderboardEntry[] {
  const friendIds = getFriends(userId);
  const all = getGlobalLeaderboard(currentUserId, currentName, currentPoints, currentAvatar);
  // Include self + friends
  return all.filter(e => e.userId === currentUserId || friendIds.includes(e.userId)).sort((a, b) => b.points - a.points);
}

export function addFriendByName(userId: string, friendName: string, currentUserId: string, currentName: string, currentPoints: number, currentAvatar: string): { success: boolean; friendEntry?: LeaderboardEntry } {
  const all = getGlobalLeaderboard(currentUserId, currentName, currentPoints, currentAvatar);
  const found = all.find(e => e.name.toLowerCase() === friendName.toLowerCase() && e.userId !== userId);
  if (!found) return { success: false };
  addFriend(userId, found.userId);
  return { success: true, friendEntry: found };
}
