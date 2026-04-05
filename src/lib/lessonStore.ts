// Multi-lesson system: definitions, progress tracking, unlock logic

export interface LessonQuiz {
  question: string;
  options: { id: string; text: string; correct: boolean }[];
}

export interface LessonDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string; // tailwind gradient classes
  videoId: string; // YouTube video ID
  videoDuration: string;
  quizQuestions: LessonQuiz[];
  challenges: { id: number; title: string; description: string; points: number }[];
}

export const LESSONS: LessonDef[] = [
  {
    id: 'water-conservation',
    title: 'Water Conservation',
    description: 'Learn techniques to save and conserve water in daily life',
    emoji: '💧',
    color: 'from-blue-400 to-teal-500',
    videoId: 'nTcFXJT0Fsc',
    videoDuration: '~3 min',
    quizQuestions: [
      {
        question: 'Why is water conservation important?',
        options: [
          { id: 'A', text: 'Water is unlimited and never runs out', correct: false },
          { id: 'B', text: 'Fresh water is a limited resource essential for life', correct: true },
          { id: 'C', text: 'It only matters in deserts', correct: false },
          { id: 'D', text: 'Conservation wastes more water', correct: false },
        ],
      },
      {
        question: 'Which is a good way to save water?',
        options: [
          { id: 'A', text: 'Leave the tap running while brushing teeth', correct: false },
          { id: 'B', text: 'Take 30-minute showers daily', correct: false },
          { id: 'C', text: 'Fix leaking taps and use a bucket for bathing', correct: true },
          { id: 'D', text: "Water the garden at noon when it's hottest", correct: false },
        ],
      },
      {
        question: 'What is rainwater harvesting?',
        options: [
          { id: 'A', text: 'Dumping rainwater into drains', correct: false },
          { id: 'B', text: 'Collecting and storing rainwater for later use', correct: true },
          { id: 'C', text: 'Selling rainwater commercially', correct: false },
          { id: 'D', text: 'Preventing rain from falling', correct: false },
        ],
      },
    ],
    challenges: [
      { id: 1, title: 'Turn Off Tap', description: 'Turn off the tap while brushing or washing hands', points: 15 },
      { id: 2, title: 'Bucket Bath', description: 'Take a bucket bath instead of a shower', points: 20 },
      { id: 3, title: 'Fix Leak', description: 'Fix a leaking tap or pipe at home', points: 25 },
      { id: 4, title: 'Reuse Water', description: 'Reuse water from washing for watering plants', points: 18 },
      { id: 5, title: 'Rainwater Collection', description: 'Collect rainwater in a container for later use', points: 22 },
    ],
  },
  {
    id: 'plastic-pollution',
    title: 'Plastic Pollution',
    description: 'Understand the impact of plastic waste on our environment',
    emoji: '♻️',
    color: 'from-orange-400 to-red-500',
    videoId: 'RS7IzU2VJIQ',
    videoDuration: '~4 min',
    quizQuestions: [
      {
        question: 'How long does it take for a plastic bottle to decompose?',
        options: [
          { id: 'A', text: '10 years', correct: false },
          { id: 'B', text: '50 years', correct: false },
          { id: 'C', text: '450+ years', correct: true },
          { id: 'D', text: '5 years', correct: false },
        ],
      },
      {
        question: 'What is a microplastic?',
        options: [
          { id: 'A', text: 'A large plastic container', correct: false },
          { id: 'B', text: 'Tiny plastic particles less than 5mm', correct: true },
          { id: 'C', text: 'A brand of recyclable plastic', correct: false },
          { id: 'D', text: 'Plastic used in electronics', correct: false },
        ],
      },
      {
        question: 'Which action best reduces plastic pollution?',
        options: [
          { id: 'A', text: 'Using single-use plastic bags', correct: false },
          { id: 'B', text: 'Burning plastic waste', correct: false },
          { id: 'C', text: 'Using reusable bags and bottles', correct: true },
          { id: 'D', text: 'Throwing plastic in rivers', correct: false },
        ],
      },
    ],
    challenges: [
      { id: 11, title: 'Plastic-Free Day', description: 'Go one full day without using single-use plastic', points: 20 },
      { id: 12, title: 'Bring Your Bottle', description: 'Use a reusable water bottle for a week', points: 15 },
      { id: 13, title: 'Cleanup Drive', description: 'Pick up plastic waste in your neighborhood', points: 25 },
      { id: 14, title: 'Say No to Straws', description: 'Refuse plastic straws for a week', points: 12 },
      { id: 15, title: 'Cloth Bag Champion', description: 'Use cloth bags for all shopping trips', points: 18 },
    ],
  },
  {
    id: 'climate-change',
    title: 'Climate Change',
    description: 'Explore the causes and effects of global climate change',
    emoji: '🌡️',
    color: 'from-amber-400 to-orange-600',
    videoId: 'G4H1N_yXBiA',
    videoDuration: '~5 min',
    quizQuestions: [
      {
        question: 'What is the main greenhouse gas causing climate change?',
        options: [
          { id: 'A', text: 'Oxygen', correct: false },
          { id: 'B', text: 'Carbon dioxide (CO₂)', correct: true },
          { id: 'C', text: 'Nitrogen', correct: false },
          { id: 'D', text: 'Helium', correct: false },
        ],
      },
      {
        question: 'What is a major effect of climate change?',
        options: [
          { id: 'A', text: 'Rising sea levels', correct: true },
          { id: 'B', text: 'Increased oxygen production', correct: false },
          { id: 'C', text: 'Cooler global temperatures', correct: false },
          { id: 'D', text: 'More fossil fuels created', correct: false },
        ],
      },
      {
        question: 'How can individuals help fight climate change?',
        options: [
          { id: 'A', text: 'Drive more cars', correct: false },
          { id: 'B', text: 'Cut down forests', correct: false },
          { id: 'C', text: 'Reduce energy use and plant trees', correct: true },
          { id: 'D', text: 'Use more plastic', correct: false },
        ],
      },
    ],
    challenges: [
      { id: 21, title: 'Plant a Tree', description: 'Plant a tree or sapling in your area', points: 30 },
      { id: 22, title: 'Lights Off Hour', description: 'Turn off all unnecessary lights for an hour', points: 12 },
      { id: 23, title: 'Walk or Cycle', description: 'Walk or cycle instead of using a vehicle', points: 18 },
      { id: 24, title: 'Unplug Devices', description: 'Unplug idle electronics for a day', points: 15 },
      { id: 25, title: 'Meat-Free Meal', description: 'Have a plant-based meal to reduce carbon footprint', points: 15 },
    ],
  },
  {
    id: 'renewable-energy',
    title: 'Renewable Energy',
    description: 'Discover clean energy sources powering our future',
    emoji: '⚡',
    color: 'from-yellow-400 to-green-500',
    videoId: '1kUE0BZtTRc',
    videoDuration: '~4 min',
    quizQuestions: [
      {
        question: 'Which of these is a renewable energy source?',
        options: [
          { id: 'A', text: 'Coal', correct: false },
          { id: 'B', text: 'Natural gas', correct: false },
          { id: 'C', text: 'Solar power', correct: true },
          { id: 'D', text: 'Petroleum', correct: false },
        ],
      },
      {
        question: 'What device converts sunlight into electricity?',
        options: [
          { id: 'A', text: 'Wind turbine', correct: false },
          { id: 'B', text: 'Solar panel', correct: true },
          { id: 'C', text: 'Generator', correct: false },
          { id: 'D', text: 'Battery', correct: false },
        ],
      },
      {
        question: 'Why is renewable energy important?',
        options: [
          { id: 'A', text: 'It creates more pollution', correct: false },
          { id: 'B', text: 'It will run out quickly', correct: false },
          { id: 'C', text: 'It reduces pollution and is sustainable', correct: true },
          { id: 'D', text: 'It is more expensive than fossil fuels forever', correct: false },
        ],
      },
    ],
    challenges: [
      { id: 31, title: 'Solar Survey', description: 'Count solar panels in your neighborhood', points: 15 },
      { id: 32, title: 'Energy Audit', description: 'Track your home energy usage for a day', points: 20 },
      { id: 33, title: 'Switch Off', description: 'Use only natural light for half a day', points: 18 },
      { id: 34, title: 'Green Research', description: 'Research a renewable energy project near you', points: 22 },
      { id: 35, title: 'Fan Not AC', description: 'Use a fan instead of AC for a full day', points: 15 },
    ],
  },
];

// ── Progress tracking ──

const PROGRESS_KEY = 'ecolearn_lesson_progress';

export interface LessonProgress {
  lessonId: string;
  quizCompleted: boolean;
  challengeSubmitted: boolean;
  completedAt?: string;
}

function getProgressMap(studentName: string): Record<string, LessonProgress> {
  try {
    const raw = localStorage.getItem(`${PROGRESS_KEY}_${studentName.toLowerCase()}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveProgressMap(studentName: string, map: Record<string, LessonProgress>) {
  localStorage.setItem(`${PROGRESS_KEY}_${studentName.toLowerCase()}`, JSON.stringify(map));
}

export function getLessonProgress(studentName: string, lessonId: string): LessonProgress {
  const map = getProgressMap(studentName);
  return map[lessonId] || { lessonId, quizCompleted: false, challengeSubmitted: false };
}

export function markQuizCompleted(studentName: string, lessonId: string) {
  const map = getProgressMap(studentName);
  const prog = map[lessonId] || { lessonId, quizCompleted: false, challengeSubmitted: false };
  prog.quizCompleted = true;
  if (prog.quizCompleted && prog.challengeSubmitted && !prog.completedAt) {
    prog.completedAt = new Date().toISOString();
  }
  map[lessonId] = prog;
  saveProgressMap(studentName, map);
}

export function markChallengeSubmitted(studentName: string, lessonId: string) {
  const map = getProgressMap(studentName);
  const prog = map[lessonId] || { lessonId, quizCompleted: false, challengeSubmitted: false };
  prog.challengeSubmitted = true;
  if (prog.quizCompleted && prog.challengeSubmitted && !prog.completedAt) {
    prog.completedAt = new Date().toISOString();
  }
  map[lessonId] = prog;
  saveProgressMap(studentName, map);
}

export function isLessonCompleted(studentName: string, lessonId: string): boolean {
  const prog = getLessonProgress(studentName, lessonId);
  return prog.quizCompleted; // Quiz completion unlocks next lesson
}

export function isLessonUnlocked(studentName: string, lessonIndex: number): boolean {
  if (lessonIndex === 0) return true;
  const prevLesson = LESSONS[lessonIndex - 1];
  return isLessonCompleted(studentName, prevLesson.id);
}

export function getLessonProgressPercent(studentName: string, lessonId: string): number {
  const prog = getLessonProgress(studentName, lessonId);
  let pct = 0;
  if (prog.quizCompleted) pct += 50;
  if (prog.challengeSubmitted) pct += 50;
  return pct;
}

export function getCompletedLessonsCount(studentName: string): number {
  return LESSONS.filter(l => isLessonCompleted(studentName, l.id)).length;
}

/** Returns the first lesson that hasn't been completed, or the last lesson if all are done */
export function getFirstIncompleteLessonIndex(studentName: string): number {
  for (let i = 0; i < LESSONS.length; i++) {
    if (!isLessonCompleted(studentName, LESSONS[i].id)) return i;
  }
  return LESSONS.length - 1;
}
