// Shared submission store using localStorage for cross-dashboard communication

export interface Submission {
  id: string;
  studentName: string;
  challengeId: number;
  challengeTitle: string;
  description: string;
  imageDataUrl: string | null;
  points: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface StudentPoints {
  [studentName: string]: number;
}

const SUBMISSIONS_KEY = 'ecolearn_submissions';
const POINTS_KEY = 'ecolearn_student_points';

// ── Submissions ──

export function getSubmissions(): Submission[] {
  try {
    const data = localStorage.getItem(SUBMISSIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSubmissions(submissions: Submission[]) {
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(submissions));
  window.dispatchEvent(new Event('ecolearn-store-update'));
}

export function addSubmission(submission: Omit<Submission, 'id' | 'status' | 'createdAt'>): Submission {
  const newSub: Submission = {
    ...submission,
    id: crypto.randomUUID(),
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  const subs = getSubmissions();
  subs.unshift(newSub);
  saveSubmissions(subs);
  return newSub;
}

export function updateSubmissionStatus(id: string, status: 'approved' | 'rejected') {
  const subs = getSubmissions();
  const sub = subs.find(s => s.id === id);
  if (!sub || sub.status !== 'pending') return null;

  sub.status = status;
  saveSubmissions(subs);

  // If approved, add points to student
  if (status === 'approved') {
    addPoints(sub.studentName, sub.points);
  }

  return sub;
}

export function getSubmissionsByStudent(studentName: string): Submission[] {
  return getSubmissions().filter(s => s.studentName.toLowerCase() === studentName.toLowerCase());
}

export function getPendingSubmissions(): Submission[] {
  return getSubmissions().filter(s => s.status === 'pending');
}

// ── Points ──

export function getPointsMap(): StudentPoints {
  try {
    const data = localStorage.getItem(POINTS_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

function savePointsMap(map: StudentPoints) {
  localStorage.setItem(POINTS_KEY, JSON.stringify(map));
  window.dispatchEvent(new Event('ecolearn-store-update'));
}

export function getStudentPoints(studentName: string, basePoints: number = 0): number {
  const map = getPointsMap();
  return (map[studentName.toLowerCase()] ?? 0) + basePoints;
}

export function addPoints(studentName: string, points: number) {
  const map = getPointsMap();
  const key = studentName.toLowerCase();
  map[key] = (map[key] ?? 0) + points;
  savePointsMap(map);
}

export function initStudentPoints(studentName: string, basePoints: number) {
  const map = getPointsMap();
  const key = studentName.toLowerCase();
  if (!(key in map)) {
    map[key] = basePoints;
    savePointsMap(map);
  }
}

// ── Hook helper: listen to store changes ──

export function onStoreUpdate(callback: () => void) {
  const handler = () => callback();
  window.addEventListener('ecolearn-store-update', handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener('ecolearn-store-update', handler);
    window.removeEventListener('storage', handler);
  };
}
