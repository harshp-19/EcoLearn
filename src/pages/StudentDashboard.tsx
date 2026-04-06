import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Leaf, Trophy, Upload, Play, Award, Target, TreePine, Home, Sun,
  Users, LogOut, Clock, CheckCircle, XCircle, FileText, Flame, Lightbulb, ListChecks, BookOpen, Snowflake, Zap, Info, Share2
} from 'lucide-react';
import { getActiveEquipment, ALL_REWARDS } from '@/lib/rewardsStore';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import ecoLearnLogo from '@/assets/ecolearn-logo.jpg';
import { QuizModal } from '@/components/QuizModal';
import { ChallengeUploadModal } from '@/components/ChallengeUploadModal';
import { LessonPath } from '@/components/LessonPath';
import { ShareModal } from '@/components/ShareModal';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  addSubmission, addPoints, getSubmissionsByStudent, initStudentPoints,
  getStudentPoints, onStoreUpdate, type Submission,
} from '@/lib/submissionStore';
import {
  ALL_BADGES, getUnlockedBadges, getQuizzesCompleted, incrementQuizzes,
  checkAndUnlockBadges, recordActivity, getStreak, getDailyMissions,
  completeMission, getDailyEcoTip, type DailyMission, getStreakInfo,
  isDoublePointsDay, type StreakResult,
} from '@/lib/gamificationStore';
import {
  LESSONS, type LessonDef, markQuizCompleted, markChallengeSubmitted,
  getCompletedLessonsCount, getFirstIncompleteLessonIndex,
} from '@/lib/lessonStore';
import { getCurrentUser, logout } from '@/lib/authStore';

const BASE_POINTS = 85;

const StudentDashboard = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const userName = user?.name || 'Aarav';
  const userAvatar = user?.avatar || '';

  const [activeEquipment, setActiveEquipment] = useState(() => getActiveEquipment(userName));
  const equippedAvatarReward = ALL_REWARDS.find(r => r.id === activeEquipment.activeAvatar);
  const equippedTitleReward = ALL_REWARDS.find(r => r.id === activeEquipment.activeTitle);
  const displayAvatar = equippedAvatarReward?.icon || '';
  const displayTitle = equippedTitleReward?.name || '';

  useEffect(() => { initStudentPoints(userName, BASE_POINTS); }, [userName]);

  const [ecoPoints, setEcoPoints] = useState(() => getStudentPoints(userName, 0) || BASE_POINTS);
  const [mySubmissions, setMySubmissions] = useState<Submission[]>([]);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [unlockedBadgeIds, setUnlockedBadgeIds] = useState<string[]>(() => getUnlockedBadges(userName));
  const [quizzesCompleted, setQuizzesCompleted] = useState(() => getQuizzesCompleted(userName));
  const [streak, setStreak] = useState(() => getStreak(userName));
  const [showCelebration, setShowCelebration] = useState(false);
  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>(() => getDailyMissions(userName));
  const [activeLesson, setActiveLesson] = useState<LessonDef>(() => LESSONS[getFirstIncompleteLessonIndex(userName)]);
  const [completedLessons, setCompletedLessons] = useState(() => getCompletedLessonsCount(userName));
  const [streakInfo, setStreakInfo] = useState(() => getStreakInfo(userName));
  const [doublePoints] = useState(() => isDoublePointsDay());
  const [shareModal, setShareModal] = useState<{ isOpen: boolean; type: 'badge' | 'quiz' | 'achievement'; title: string; emoji: string; description?: string }>({ isOpen: false, type: 'badge', title: '', emoji: '' });
  const ecoTip = getDailyEcoTip();

  useEffect(() => {
    const result = recordActivity(userName);
    setStreak(result.streakCount);
    setStreakInfo(getStreakInfo(userName));

    if (result.streakBroken) {
      toast.error('💔 Streak Lost!', { description: 'Your streak was reset. Stay active daily!' });
    } else if (result.freezeUsed) {
      toast.info('❄️ Streak Freeze Used!', { description: 'You missed a day but your streak is saved!' });
    } else if (result.increased && result.streakCount > 1) {
      const bonusPoints = doublePoints ? 4 : 2;
      addPoints(userName, bonusPoints);
      toast.success(`🔥 ${result.streakCount} day streak!`, {
        description: `+${bonusPoints} bonus points${doublePoints ? ' (2x Double Points Day!)' : ''}`
      });
    }

    if (doublePoints) {
      toast('⚡ Double Points Day!', { description: 'All points earned today are doubled!' });
    }
  }, [userName]);

  const getPointsMultiplier = () => doublePoints ? 2 : 1;

  const refreshData = useCallback(() => {
    setEcoPoints(getStudentPoints(userName, 0) || BASE_POINTS);
    setMySubmissions(getSubmissionsByStudent(userName));
    setUnlockedBadgeIds(getUnlockedBadges(userName));
    setDailyMissions(getDailyMissions(userName));
    setCompletedLessons(getCompletedLessonsCount(userName));
    setStreakInfo(getStreakInfo(userName));
    setActiveEquipment(getActiveEquipment(userName));
  }, [userName]);

  useEffect(() => {
    refreshData();
    const unsub = onStoreUpdate(refreshData);
    const onFocus = () => refreshData();
    window.addEventListener('focus', onFocus);
    const interval = setInterval(refreshData, 5000);
    return () => { unsub(); window.removeEventListener('focus', onFocus); clearInterval(interval); };
  }, [refreshData]);

  const approvedChallenges = mySubmissions.filter(s => s.status === 'approved').length;

  const runBadgeCheck = useCallback(() => {
    const pts = getStudentPoints(userName, 0) || BASE_POINTS;
    const stats = { totalPoints: pts, quizzesCompleted: getQuizzesCompleted(userName), challengesApproved: getSubmissionsByStudent(userName).filter(s => s.status === 'approved').length, streakCount: getStreak(userName) };
    const newBadges = checkAndUnlockBadges(userName, stats);
    if (newBadges.length > 0) {
      setUnlockedBadgeIds(getUnlockedBadges(userName));
      newBadges.forEach((id) => {
        const b = ALL_BADGES.find(x => x.id === id);
        if (b) toast.success(`🏆 NEW BADGE UNLOCKED! ${b.emoji} ${b.name}`, { description: b.description });
      });
    }
  }, [userName]);

  const leaderboard = [
    { id: 1, name: 'Arjun', points: 245 },
    { id: 2, name: 'Jiya', points: 189 },
    { id: 3, name: userName, points: ecoPoints },
    { id: 4, name: 'Rohan', points: 76 },
    { id: 5, name: 'Riya', points: 52 },
  ].sort((a, b) => b.points - a.points);

  const getProgressLevel = (points: number) => {
    if (points >= 1000) return { icon: Sun, name: 'Solar Pioneer', progress: 100, next: 'Max Level' };
    if (points >= 500) return { icon: Home, name: 'Eco Village', progress: (points - 500) / 500 * 100, next: 'Solar Pioneer (1000 pts)' };
    if (points >= 100) return { icon: TreePine, name: 'Forest Guardian', progress: (points - 100) / 400 * 100, next: 'Eco Village (500 pts)' };
    return { icon: Leaf, name: 'Seedling', progress: points, next: 'Forest Guardian (100 pts)' };
  };

  const currentLevel = getProgressLevel(ecoPoints);
  const IconComponent = currentLevel.icon;

  const handleQuizComplete = (correct: boolean) => {
    if (correct) {
      const pts = 5 * getPointsMultiplier();
      addPoints(userName, pts);
      const newCount = incrementQuizzes(userName);
      setQuizzesCompleted(newCount);
      setEcoPoints(prev => prev + pts);
      markQuizCompleted(userName, activeLesson.id);
      const streakResult = recordActivity(userName);
      setStreak(streakResult.streakCount);
      setShowCelebration(true);
      toast.success('🎉 Awesome! Correct Answer!', { description: `+${pts} eco-points earned!${doublePoints ? ' (2x!)' : ''} 🌟 Streak: ${streakResult.streakCount} days` });
      setTimeout(() => {
        setShowCelebration(false);
        setShareModal({ isOpen: true, type: 'quiz', title: activeLesson.title, emoji: activeLesson.emoji, description: `Scored ${pts} eco-points!` });
      }, 1000);
      runBadgeCheck();
      refreshData();
    } else {
      toast.error('❌ Oops! Not quite right', { description: 'Don\'t worry! Try again to earn those points! 💪' });
    }
    setShowQuizModal(false);
  };

  const handleChallengeUpload = (file: File, challengeId: number, challengeTitle: string, description: string, points: number) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      addSubmission({ studentName: userName, challengeId, challengeTitle, description, imageDataUrl: e.target?.result as string, points });
      markChallengeSubmitted(userName, activeLesson.id);
      const streakResult = recordActivity(userName);
      setStreak(streakResult.streakCount);
      refreshData();
      toast.success('📸 Challenge Submitted!', { description: `Your ${activeLesson.title.toLowerCase()} action is pending teacher approval ⏳` });
    };
    reader.readAsDataURL(file);
    setShowUploadModal(false);
  };

  const handleCompleteMission = (missionId: number) => {
    const updated = completeMission(userName, missionId);
    setDailyMissions(updated);
    const pts = 3 * getPointsMultiplier();
    addPoints(userName, pts);
    setEcoPoints(prev => prev + pts);
    recordActivity(userName);
    toast.success('✅ Mission Complete!', { description: `+${pts} eco-points earned!${doublePoints ? ' (2x!)' : ''}` });
    runBadgeCheck();
  };

  const handleSelectLesson = (lesson: LessonDef) => {
    setActiveLesson(lesson);
    setIsVideoPlaying(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStatusBadge = (status: Submission['status']) => {
    switch (status) {
      case 'pending': return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200"><Clock className="w-3 h-3 mr-1" /> Pending ⏳</Badge>;
      case 'approved': return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200"><CheckCircle className="w-3 h-3 mr-1" /> Approved ✅</Badge>;
      case 'rejected': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200"><XCircle className="w-3 h-3 mr-1" /> Rejected ❌</Badge>;
    }
  };

  const missionsCompleted = dailyMissions.filter(m => m.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-blue-50">
      {/* Double Points Banner */}
      {doublePoints && (
        <div className="bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-400 text-white text-center py-2 font-bold text-sm">
          <Zap className="w-4 h-4 inline mr-1" />
          ⚡ DOUBLE POINTS DAY — All points earned today are 2x! ⚡
        </div>
      )}

      {/* Header */}
      <header className="glass-card m-4 mb-6">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-4">
            <img src={ecoLearnLogo} alt="EcoLearn" className="w-10 h-10" />
            <h1 className="text-2xl font-bold eco-gradient bg-clip-text text-transparent">EcoLearn</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 bg-primary/10 rounded-full px-4 py-2 transition-all duration-300 ${showCelebration ? 'celebration animate-wiggle' : ''}`}>
              <Trophy className="w-5 h-5 text-primary" />
              <span className="font-bold text-primary text-xl">{ecoPoints}</span>
              <span className="text-sm font-medium text-primary/80">pts ✨</span>
            </div>
            {/* Streak with freeze info */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className={`flex items-center space-x-1 rounded-full px-3 py-1 transition-all duration-500 ${
                    streakInfo.lastActiveDate === new Date().toISOString().slice(0, 10)
                      ? 'bg-emerald-100 border border-emerald-300'
                      : 'bg-red-100 border border-red-300 animate-pulse'
                  }`}>
                    <Flame className={`w-4 h-4 ${streak > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
                    <span className={`text-sm font-semibold ${
                      streakInfo.lastActiveDate === new Date().toISOString().slice(0, 10) ? 'text-emerald-700' : 'text-red-600'
                    }`}>
                      {streak > 0 ? `${streak} 🔥` : 'No streak'}
                    </span>
                    {streakInfo.freezeAvailable && !streakInfo.freezeUsed && (
                      <Snowflake className="w-3 h-3 text-blue-400 ml-1" />
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-[220px] text-center">
                  <p className="font-semibold">🔥 Streak Benefits</p>
                  <p className="text-xs mt-1">+2 bonus points daily • Unlock badges at 7 & 30 days • Freeze saves 1 missed day</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <div className="flex items-center space-x-2">
              {displayAvatar ? (
                <div className="w-10 h-10 rounded-full border-2 border-primary/20 bg-primary/10 flex items-center justify-center text-xl">
                  {displayAvatar}
                </div>
              ) : userAvatar ? (
                <img src={userAvatar} alt={userName} className="w-10 h-10 rounded-full border-2 border-primary/20" />
              ) : (
                <div className="w-10 h-10 rounded-full border-2 border-primary/20 bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                  {userName[0]?.toUpperCase()}
                </div>
              )}
              <div className="hidden md:block">
                <p className="font-semibold">{userName}</p>
                {displayTitle ? (
                  <p className="text-sm text-primary font-medium">{displayTitle}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">Level: {currentLevel.name}</p>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout} className="hover:bg-destructive hover:text-destructive-foreground">
              <LogOut className="w-4 h-4 mr-2" />Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mx-4">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">

          {/* Lesson Progress Overview */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <BookOpen className="w-5 h-5 mr-2 text-primary" />
                  Learning Path
                </span>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  {completedLessons}/{LESSONS.length} lessons completed
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-3">
                <Progress value={(completedLessons / LESSONS.length) * 100} className="h-2" />
              </div>
              <LessonPath
                studentName={userName}
                activeLessonId={activeLesson.id}
                onSelectLesson={handleSelectLesson}
              />
            </CardContent>
          </Card>

          {/* Active Lesson */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <span className="text-2xl mr-2">{activeLesson.emoji}</span>
                {activeLesson.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{activeLesson.description}</p>
            </CardHeader>
            <CardContent>
              <div className="relative mb-4 rounded-lg overflow-hidden bg-black">
                {!isVideoPlaying ? (
                  <div className={`relative w-full h-64 bg-gradient-to-br ${activeLesson.color} flex items-center justify-center`}>
                    <div className="text-center text-white">
                      <span className="text-5xl block mb-3">{activeLesson.emoji}</span>
                      <p className="text-lg font-bold">{activeLesson.title}</p>
                      <p className="text-sm opacity-80">{activeLesson.videoDuration}</p>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <Button size="lg" onClick={() => setIsVideoPlaying(true)} className="bg-white/90 text-primary hover:bg-white transform hover:scale-105 transition-all duration-300">
                        <Play className="w-6 h-6 mr-2" />Watch Lesson ({activeLesson.videoDuration})
                      </Button>
                    </div>
                  </div>
                ) : (
                  <iframe width="100%" height="256"
                    src={`https://www.youtube.com/embed/${activeLesson.videoId}?autoplay=1`}
                    title={activeLesson.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen className="w-full h-64" />
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button onClick={() => setShowQuizModal(true)} className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
                  {activeLesson.emoji} Take {activeLesson.title} Quiz (+{5 * getPointsMultiplier()} pts)
                </Button>
                <Button onClick={() => setShowUploadModal(true)} className="flex-1 bg-secondary text-secondary-foreground hover:bg-secondary/90">
                  <Upload className="w-4 h-4 mr-2" />📸 Upload {activeLesson.title} Action
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Streak Card */}
          <Card className={`glass-card transition-all duration-500 ${
            streakInfo.lastActiveDate === new Date().toISOString().slice(0, 10)
              ? 'border-emerald-300/60 shadow-emerald-100'
              : 'border-red-300/60 shadow-red-100'
          }`}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Flame className={`w-5 h-5 mr-2 transition-all duration-500 ${streak > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
                  Streak & Bonuses
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="w-4 h-4 ml-2 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[240px]">
                        <p className="text-xs">Stay active daily to build your streak! Earn +2 bonus points per day, unlock badges at 7 & 30 days, and use Streak Freeze to skip one day without losing progress.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </span>
                <div className="flex items-center gap-2">
                  {streakInfo.lastActiveDate !== new Date().toISOString().slice(0, 10) && streak > 0 && (
                    <Badge variant="destructive" className="animate-pulse text-xs">
                      ⚠️ Complete an activity to keep your streak!
                    </Badge>
                  )}
                  {doublePoints && (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                      <Zap className="w-3 h-3 mr-1" /> 2x Points Today!
                    </Badge>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Prominent streak display */}
              <div className={`text-center p-5 rounded-2xl mb-4 transition-all duration-500 ${
                streakInfo.lastActiveDate === new Date().toISOString().slice(0, 10)
                  ? 'bg-gradient-to-br from-emerald-50 to-green-100 border border-emerald-200'
                  : 'bg-gradient-to-br from-red-50 to-orange-50 border border-red-200'
              }`}>
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-2 ${
                  streak > 0 ? 'bg-orange-100' : 'bg-muted'
                }`}>
                  <span className={`text-4xl transition-transform duration-700 inline-block ${showCelebration ? 'scale-125' : 'scale-100'}`}>🔥</span>
                </div>
                <div className={`text-4xl font-extrabold mb-1 transition-all duration-300 ${
                  showCelebration ? 'scale-110' : 'scale-100'
                } ${streakInfo.lastActiveDate === new Date().toISOString().slice(0, 10) ? 'text-emerald-700' : 'text-orange-600'}`}>
                  {streak}
                </div>
                <p className="text-sm font-semibold text-muted-foreground">
                  {streak === 0
                    ? "Start your streak today!"
                    : streak === 1
                    ? "You're on a 1 day streak! 🌱"
                    : `You're on a ${streak} day streak! 🔥`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 rounded-xl bg-blue-50 border border-blue-200/50">
                  <Snowflake className="w-6 h-6 mx-auto text-blue-400 mb-1" />
                  <div className="text-base font-bold text-blue-600">
                    {streakInfo.freezeAvailable && !streakInfo.freezeUsed ? '❄️ Available' : '🚫 Used'}
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">Streak Freeze</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-purple-50 border border-purple-200/50">
                  <Target className="w-6 h-6 mx-auto text-purple-500 mb-1" />
                  <div className="text-sm font-bold text-purple-600">
                    {streak >= 30 ? '🏆 Eco Legend!' : streak >= 7 ? '🔥 Week Warrior!' : `${7 - streak} more day${7 - streak !== 1 ? 's' : ''} to badge!`}
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">Next Milestone</p>
                </div>
              </div>

              {/* Streak progress bar */}
              <div className="mt-4">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Progress to {streak < 7 ? '🏅 Week Warrior' : '🏆 Eco Legend'}</span>
                  <span>{streak}/{streak < 7 ? 7 : 30} days</span>
                </div>
                <Progress value={(streak / (streak < 7 ? 7 : 30)) * 100} className="h-2.5" />
              </div>
            </CardContent>
          </Card>

          {/* Daily Missions */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center"><ListChecks className="w-5 h-5 mr-2 text-secondary" />Today's Missions</span>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">{missionsCompleted}/3 completed</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dailyMissions.map((mission) => (
                  <div key={mission.id} className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${mission.completed ? 'bg-primary/5 border-primary/20' : 'bg-white/50 border-white/20 hover:bg-white/70'}`}>
                    <div className="flex items-center space-x-3">
                      <Checkbox checked={mission.completed} disabled={mission.completed}
                        onCheckedChange={() => !mission.completed && handleCompleteMission(mission.id)} />
                      <span className={`text-sm font-medium ${mission.completed ? 'line-through text-muted-foreground' : ''}`}>{mission.text}</span>
                    </div>
                    <span className="text-xs font-bold text-primary">+{mission.points * getPointsMultiplier()} pts</span>
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <Progress value={(missionsCompleted / 3) * 100} className="h-2" />
              </div>
            </CardContent>
          </Card>

          {/* AI Eco Tip */}
          <Card className="glass-card border-accent/20">
            <CardContent className="p-6 flex items-start space-x-4">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                <Lightbulb className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-accent mb-1">💡 Daily Eco Tip</h3>
                <p className="text-sm text-foreground">{ecoTip}</p>
              </div>
            </CardContent>
          </Card>

          {/* My Submissions */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2 text-secondary" />My Submissions ({mySubmissions.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mySubmissions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No submissions yet</p>
                  <p className="text-sm">Upload a challenge to get started! 🌟</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {mySubmissions.map((sub) => (
                    <div key={sub.id} className="flex items-center justify-between p-4 rounded-xl bg-white/50 border border-white/20 hover:bg-white/70 transition-all duration-200">
                      <div className="flex items-center space-x-4">
                        {sub.imageDataUrl && <img src={sub.imageDataUrl} alt="Submission" className="w-14 h-14 rounded-lg object-cover border border-border" />}
                        <div>
                          <h4 className="font-semibold text-sm">{sub.challengeTitle}</h4>
                          <p className="text-xs text-muted-foreground line-clamp-1">{sub.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">{new Date(sub.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-xs font-bold text-primary">+{sub.points} pts</span>
                        {getStatusBadge(sub.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Progress Overview */}
          <Card className="glass-card">
            <CardHeader><CardTitle>Learning Progress</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center p-4 rounded-xl bg-primary/5 hover:bg-primary/10 transition-all duration-300 hover:scale-105">
                  <div className="text-4xl font-bold text-primary mb-2">{completedLessons}</div>
                  <p className="text-sm font-medium text-primary">📚 Lessons Done</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-primary/5 hover:bg-primary/10 transition-all duration-300 hover:scale-105">
                  <div className="text-4xl font-bold text-primary mb-2">{quizzesCompleted}</div>
                  <p className="text-sm font-medium text-primary">🧠 Quizzes Completed</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-secondary/5 hover:bg-secondary/10 transition-all duration-300 hover:scale-105">
                  <div className="text-4xl font-bold text-secondary mb-2">{approvedChallenges}</div>
                  <p className="text-sm font-medium text-secondary">✅ Challenges Approved</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-accent/5 hover:bg-accent/10 transition-all duration-300 hover:scale-105">
                  <div className="text-4xl font-bold text-accent mb-2">{unlockedBadgeIds.length}</div>
                  <p className="text-sm font-medium text-accent">🏆 Badges Earned</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Nav */}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-auto py-3 flex flex-col items-center gap-1 hover:bg-primary/5 hover:border-primary/30" onClick={() => navigate('/rewards')}>
              <span className="text-lg">🎁</span>
              <span className="text-xs font-medium">Rewards</span>
            </Button>
            <Button variant="outline" className="h-auto py-3 flex flex-col items-center gap-1 hover:bg-primary/5 hover:border-primary/30" onClick={() => navigate('/leaderboard')}>
              <span className="text-lg">🏆</span>
              <span className="text-xs font-medium">Leaderboard</span>
            </Button>
          </div>
          {/* Progress Level */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center"><IconComponent className="w-5 h-5 mr-2 text-primary" />Growth Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold eco-gradient bg-clip-text text-transparent mb-3">{currentLevel.name}</div>
                <div className="relative mb-4">
                  <Progress value={currentLevel.progress} className="h-4" />
                </div>
                <p className="text-sm font-medium text-muted-foreground bg-muted/20 rounded-full px-3 py-1">🎯 Next: {currentLevel.next}</p>
              </div>
              <div className="space-y-3">
                {[
                  { icon: TreePine, label: 'Tree (100 pts)', threshold: 100, color: 'text-primary' },
                  { icon: Home, label: 'Eco-hut (500 pts)', threshold: 500, color: 'text-secondary' },
                  { icon: Sun, label: 'Solar panel (1000 pts)', threshold: 1000, color: 'text-accent' },
                ].map((m) => (
                  <div key={m.label} className="flex items-center justify-between text-sm">
                    <span className="flex items-center"><m.icon className={`w-4 h-4 mr-1 ${m.color}`} />{m.label}</span>
                    <span className={ecoPoints >= m.threshold ? 'text-primary font-semibold' : 'text-muted-foreground'}>{ecoPoints >= m.threshold ? '✅' : '🔒'}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Leaderboard */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center"><Users className="w-5 h-5 mr-2 text-accent" />Class Leaderboard</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {leaderboard.map((student, index) => (
                  <div key={student.id}
                    className={`flex items-center justify-between p-4 rounded-xl transition-colors duration-200 ${student.name === userName ? 'bg-primary/5 border-2 border-primary/30 shadow-sm' : 'bg-muted/20 hover:bg-muted/30 border border-muted/30'}`}>
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${index === 0 ? 'bg-yellow-100 text-yellow-700' : index === 1 ? 'bg-gray-100 text-gray-600' : index === 2 ? 'bg-orange-100 text-orange-600' : 'bg-muted text-muted-foreground'}`}>
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                      </div>
                      <span className={`font-medium ${student.name === userName ? 'text-primary' : ''}`}>
                        {student.name}{student.name === userName ? ' (You)' : ''}
                      </span>
                    </div>
                    <span className="font-bold text-primary">{student.points}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Badges */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center"><Award className="w-5 h-5 mr-2 text-accent" />My Badges</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3">
                {ALL_BADGES.map((badge) => {
                  const unlocked = unlockedBadgeIds.includes(badge.id);
                  return (
                    <div key={badge.id} className="flex items-center gap-2">
                      <Badge variant="outline"
                        className={`flex-1 justify-center p-3 text-sm transition-all duration-300 hover:scale-[1.02] ${unlocked ? 'bg-primary/5 border-primary/20 text-primary font-semibold' : 'bg-muted/10 border-dashed border-muted/30 text-muted-foreground'}`}>
                        {unlocked ? `${badge.emoji} ${badge.name}` : `🔒 ${badge.name}`}
                      </Badge>
                      {unlocked && (
                        <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0 hover:bg-primary/10"
                          onClick={() => setShareModal({ isOpen: true, type: 'badge', title: badge.name, emoji: badge.emoji, description: badge.description })}>
                          <Share2 className="w-3.5 h-3.5 text-primary" />
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <QuizModal
        isOpen={showQuizModal}
        onClose={() => setShowQuizModal(false)}
        onComplete={handleQuizComplete}
        title={`${activeLesson.title} Quiz ${activeLesson.emoji}`}
        emoji={activeLesson.emoji}
        questions={activeLesson.quizQuestions}
      />
      <ChallengeUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleChallengeUpload}
        challenges={activeLesson.challenges}
        lessonTitle={activeLesson.title}
      />
      <ShareModal
        isOpen={shareModal.isOpen}
        onClose={() => setShareModal(prev => ({ ...prev, isOpen: false }))}
        type={shareModal.type}
        title={shareModal.title}
        emoji={shareModal.emoji}
        userName={userName}
        ecoPoints={ecoPoints}
        description={shareModal.description}
      />
    </div>
  );
};

export default StudentDashboard;
