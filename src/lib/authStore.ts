// localStorage-based auth system (simulated)

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  avatar: string; // URL or initial
  role: 'student' | 'teacher';
  ecoPoints: number;
  streakCount: number;
  lastActiveDate: string;
  freezeUsed: boolean;
  achievements: string[];
  rewards: string[];
  createdAt: string;
}

const AUTH_KEY = 'ecolearn_auth_user';

export function getCurrentUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCurrentUser(user: UserProfile) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('ecolearn-auth-change'));
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
  window.dispatchEvent(new Event('ecolearn-auth-change'));
}

export function loginOrSignup(params: {
  name: string;
  email: string;
  role: 'student' | 'teacher';
  avatar?: string;
}): UserProfile {
  // Check if user already exists
  const existing = getAllUsers().find(
    (u) => u.email.toLowerCase() === params.email.toLowerCase() && u.role === params.role
  );

  if (existing) {
    saveCurrentUser(existing);
    return existing;
  }

  const user: UserProfile = {
    userId: crypto.randomUUID(),
    name: params.name,
    email: params.email,
    avatar: params.avatar || '',
    role: params.role,
    ecoPoints: 0,
    streakCount: 0,
    lastActiveDate: '',
    freezeUsed: false,
    achievements: ['first-steps'],
    rewards: [],
    createdAt: new Date().toISOString(),
  };

  // Store in users list too
  const users = getAllUsers();
  users.push(user);
  localStorage.setItem('ecolearn_all_users', JSON.stringify(users));

  saveCurrentUser(user);
  return user;
}

export function loginWithGoogle(role: 'student' | 'teacher'): UserProfile {
  // Check if there's a previously saved Google profile for this role
  const savedKey = `ecolearn_google_profile_${role}`;
  const savedProfile = localStorage.getItem(savedKey);
  if (savedProfile) {
    try {
      const parsed = JSON.parse(savedProfile);
      return loginOrSignup({
        name: parsed.name,
        email: parsed.email,
        role,
        avatar: parsed.avatar,
      });
    } catch { /* fall through to create new */ }
  }

  // First-time Google sign-in — generates a simulated profile
  const googleNames = ['Priya Sharma', 'Arjun Patel', 'Ananya Gupta', 'Vikram Singh', 'Meera Nair'];
  const name = googleNames[Math.floor(Math.random() * googleNames.length)];
  const email = `${name.toLowerCase().replace(' ', '.')}@gmail.com`;
  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=16a34a&color=fff&bold=true`;

  // Save so future Google logins reuse the same profile
  localStorage.setItem(savedKey, JSON.stringify({ name, email, avatar }));

  return loginOrSignup({ name, email, role, avatar });
}

function getAllUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem('ecolearn_all_users');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function updateUserProfile(updates: Partial<UserProfile>) {
  const user = getCurrentUser();
  if (!user) return;
  const updated = { ...user, ...updates };
  saveCurrentUser(updated);

  // Also update in all users list
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.userId === user.userId);
  if (idx >= 0) {
    users[idx] = updated;
    localStorage.setItem('ecolearn_all_users', JSON.stringify(users));
  }
}

export function onAuthChange(callback: () => void) {
  const handler = () => callback();
  window.addEventListener('ecolearn-auth-change', handler);
  return () => window.removeEventListener('ecolearn-auth-change', handler);
}
