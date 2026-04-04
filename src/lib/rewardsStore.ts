// Rewards Store: themes, avatars, titles

export interface RewardItem {
  id: string;
  category: 'theme' | 'avatar' | 'title';
  name: string;
  icon: string;
  cost: number;
  description: string;
}

export const ALL_REWARDS: RewardItem[] = [
  // Themes
  { id: 'theme-dark', category: 'theme', name: 'Dark Mode', icon: '🌙', cost: 50, description: 'Sleek dark interface' },
  { id: 'theme-ocean', category: 'theme', name: 'Ocean Blue', icon: '🌊', cost: 80, description: 'Deep ocean vibes' },
  { id: 'theme-sunset', category: 'theme', name: 'Sunset Gold', icon: '🌅', cost: 100, description: 'Warm sunset palette' },
  // Avatars
  { id: 'avatar-dolphin', category: 'avatar', name: 'Dolphin', icon: '🐬', cost: 30, description: 'Ocean friend avatar' },
  { id: 'avatar-panda', category: 'avatar', name: 'Panda', icon: '🐼', cost: 30, description: 'Cute panda avatar' },
  { id: 'avatar-eagle', category: 'avatar', name: 'Eagle', icon: '🦅', cost: 60, description: 'Majestic eagle avatar' },
  { id: 'avatar-tree', category: 'avatar', name: 'Ancient Tree', icon: '🌳', cost: 80, description: 'Wise tree spirit' },
  // Titles
  { id: 'title-warrior', category: 'title', name: 'Eco Warrior', icon: '⚔️', cost: 40, description: 'Show your eco fight' },
  { id: 'title-hero', category: 'title', name: 'Green Hero', icon: '🦸', cost: 75, description: 'Hero of the planet' },
  { id: 'title-champion', category: 'title', name: 'Climate Champion', icon: '🏅', cost: 120, description: 'Champion of climate action' },
  { id: 'title-guardian', category: 'title', name: 'Earth Guardian', icon: '🌍', cost: 200, description: 'Ultimate protector' },
];

const REWARDS_KEY = 'ecolearn_rewards';

interface RewardsData {
  unlockedRewards: string[];
  activeTheme: string;
  activeAvatar: string;
  activeTitle: string;
}

function getRewardsData(studentName: string): RewardsData {
  try {
    const raw = localStorage.getItem(`${REWARDS_KEY}_${studentName.toLowerCase()}`);
    return raw ? JSON.parse(raw) : { unlockedRewards: [], activeTheme: '', activeAvatar: '', activeTitle: '' };
  } catch {
    return { unlockedRewards: [], activeTheme: '', activeAvatar: '', activeTitle: '' };
  }
}

function saveRewardsData(studentName: string, data: RewardsData) {
  localStorage.setItem(`${REWARDS_KEY}_${studentName.toLowerCase()}`, JSON.stringify(data));
  window.dispatchEvent(new Event('ecolearn-store-update'));
}

export function getUnlockedRewards(studentName: string): string[] {
  return getRewardsData(studentName).unlockedRewards;
}

export function getActiveEquipment(studentName: string): { activeTheme: string; activeAvatar: string; activeTitle: string } {
  const d = getRewardsData(studentName);
  return { activeTheme: d.activeTheme, activeAvatar: d.activeAvatar, activeTitle: d.activeTitle };
}

export function purchaseReward(studentName: string, rewardId: string, currentPoints: number): { success: boolean; error?: string } {
  const reward = ALL_REWARDS.find(r => r.id === rewardId);
  if (!reward) return { success: false, error: 'Reward not found' };

  const data = getRewardsData(studentName);
  if (data.unlockedRewards.includes(rewardId)) return { success: false, error: 'Already owned' };
  if (currentPoints < reward.cost) return { success: false, error: 'Not enough points' };

  data.unlockedRewards.push(rewardId);
  saveRewardsData(studentName, data);
  return { success: true };
}

export function equipReward(studentName: string, rewardId: string) {
  const reward = ALL_REWARDS.find(r => r.id === rewardId);
  if (!reward) return;
  const data = getRewardsData(studentName);
  if (!data.unlockedRewards.includes(rewardId)) return;

  if (reward.category === 'theme') data.activeTheme = rewardId;
  else if (reward.category === 'avatar') data.activeAvatar = rewardId;
  else if (reward.category === 'title') data.activeTitle = rewardId;

  saveRewardsData(studentName, data);
}

export function unequipCategory(studentName: string, category: 'theme' | 'avatar' | 'title') {
  const data = getRewardsData(studentName);
  if (category === 'theme') data.activeTheme = '';
  else if (category === 'avatar') data.activeAvatar = '';
  else if (category === 'title') data.activeTitle = '';
  saveRewardsData(studentName, data);
}
