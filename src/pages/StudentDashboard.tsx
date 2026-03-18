import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Leaf, 
  Trophy, 
  Upload, 
  Play, 
  Award, 
  Target,
  TreePine,
  Home,
  Sun,
  Users,
  LogOut
} from 'lucide-react';
import ecoLearnLogo from '@/assets/ecolearn-logo.png';
import lessonPoster from '@/assets/plastic-lesson-poster.jpg';
import lessonVideo from '@/assets/lesson-video.mp4';
import studentAvatar from '@/assets/student-avatar.jpg';
import { QuizModal } from '@/components/QuizModal';
import { ChallengeUploadModal } from '@/components/ChallengeUploadModal';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';

interface Student {
  id: number;
  name: string;
  points: number;
}

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [ecoPoints, setEcoPoints] = useState(85);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [badges, setBadges] = useState(['🌱 First Steps', '🧠 Quiz Master']);
  const [completedQuizzes, setCompletedQuizzes] = useState(3);
  const [approvedChallenges, setApprovedChallenges] = useState(2);
  const [streak, setStreak] = useState(5);
  const [showCelebration, setShowCelebration] = useState(false);

  const leaderboard: Student[] = [
    { id: 1, name: 'Arjun', points: 245 },
    { id: 2, name: 'Jiya', points: 189 },
    { id: 3, name: 'You', points: ecoPoints },
    { id: 4, name: 'Rohan', points: 76 },
    { id: 5, name: 'Riya', points: 52 }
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
      setEcoPoints(prev => prev + 5);
      setCompletedQuizzes(prev => prev + 1);
      setStreak(prev => prev + 1);
      setShowCelebration(true);
      
      toast({
        title: "🎉 Awesome! Correct Answer!",
        description: `+5 eco-points earned! 🌟 Streak: ${streak + 1} days`,
      });
      
      // Celebration timeout
      setTimeout(() => setShowCelebration(false), 1000);
      
      // Check for new badges
      if (completedQuizzes + 1 === 5 && !badges.includes('🎯 Quiz Expert')) {
        setBadges(prev => [...prev, '🎯 Quiz Expert']);
        toast({
          title: "🏆 NEW BADGE UNLOCKED!",
          description: "🎯 Quiz Expert - Complete 5 quizzes! Amazing!",
        });
      }
    } else {
      toast({
        title: "❌ Oops! Not quite right",
        description: "Don't worry! Try again to earn those points! 💪",
        variant: "destructive"
      });
    }
    setShowQuizModal(false);
  };

  const handleChallengeUpload = (file: File) => {
    // Simulate upload and submission
    toast({
      title: "📸 Challenge Submitted!",
      description: "Your eco-action is pending teacher approval",
    });
    setShowUploadModal(false);
  };

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-blue-50">
      {/* Header */}
      <header className="glass-card m-4 mb-6">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-4">
            <img src={ecoLearnLogo} alt="EcoLearn" className="w-10 h-10" />
            <h1 className="text-2xl font-bold eco-gradient bg-clip-text text-transparent">
              EcoLearn
            </h1>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className={`flex items-center space-x-2 bg-primary/10 rounded-full px-4 py-2 transition-all duration-300 ${showCelebration ? 'celebration animate-wiggle' : ''}`}>
              <Trophy className="w-5 h-5 text-primary animate-bounce-gentle" />
              <span className="font-bold text-primary text-xl">{ecoPoints}</span>
              <span className="text-sm font-medium text-primary/80">eco-points ✨</span>
            </div>
            <div className="flex items-center space-x-2 bg-accent/10 rounded-full px-3 py-1">
              <span className="text-sm font-semibold text-accent">🔥 {streak} day streak!</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <img 
                src={studentAvatar} 
                alt="Student" 
                className="w-10 h-10 rounded-full border-2 border-primary/20"
              />
              <div className="hidden md:block">
                <p className="font-semibold">Aarav</p>
                <p className="text-sm text-muted-foreground">Level: {currentLevel.name}</p>
              </div>
            </div>
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleLogout}
              className="hover:bg-destructive hover:text-destructive-foreground"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mx-4">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Current Lesson */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Play className="w-5 h-5 mr-2 text-primary" />
                Today's Lesson: Plastic Pollution & Alternatives
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative mb-4 rounded-lg overflow-hidden bg-black">
                {!isVideoPlaying ? (
                  <>
                    <img 
                      src={lessonPoster} 
                      alt="Lesson thumbnail"
                      className="w-full h-64 object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Button 
                        size="lg" 
                        onClick={() => setIsVideoPlaying(true)}
                        className="bg-white/90 text-primary hover:bg-white transform hover:scale-105 transition-all duration-300"
                      >
                        <Play className="w-6 h-6 mr-2" />
                        Watch Lesson (5:34)
                      </Button>
                    </div>
                  </>
                ) : (
                  <iframe
                    width="100%"
                    height="256"
                    src="https://www.youtube.com/embed/ju_2NuK5O-E?autoplay=1"
                    title="Plastic Pollution - How Humans are Turning the World into Plastic"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-64"
                  />
                )}
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => setShowQuizModal(true)}
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Target className="w-5 h-5 mr-2" />
                  🎯 Take Quiz (+5 pts)
                </Button>
                <Button 
                  onClick={() => setShowUploadModal(true)}
                  className="flex-1 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  📸 Upload Challenge
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Progress Overview */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Learning Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 rounded-xl bg-primary/5 hover:bg-primary/10 transition-all duration-300 hover:scale-105">
                  <div className="text-4xl font-bold text-primary mb-2 animate-bounce-gentle">{completedQuizzes}</div>
                  <p className="text-sm font-medium text-primary">🧠 Quizzes Completed</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-secondary/5 hover:bg-secondary/10 transition-all duration-300 hover:scale-105">
                  <div className="text-4xl font-bold text-secondary mb-2 animate-bounce-gentle">{approvedChallenges}</div>
                  <p className="text-sm font-medium text-secondary">✅ Challenges Approved</p>
                </div>
                <div className="text-center p-4 rounded-xl bg-accent/5 hover:bg-accent/10 transition-all duration-300 hover:scale-105">
                  <div className="text-4xl font-bold text-accent mb-2 animate-bounce-gentle">{badges.length}</div>
                  <p className="text-sm font-medium text-accent">🏆 Badges Earned</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Progress Level */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <IconComponent className="w-5 h-5 mr-2 text-primary" />
                Growth Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold eco-gradient bg-clip-text text-transparent mb-3 animate-pulse-soft">{currentLevel.name}</div>
                  <div className="relative mb-4">
                    <Progress value={currentLevel.progress} className="h-4 bg-muted/30" />
                    <div className="absolute inset-0 bg-gradient-to-r from-primary via-secondary to-accent rounded-full progress-glow transition-all duration-1000 ease-out" 
                         style={{ width: `${currentLevel.progress}%` }} />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground bg-muted/20 rounded-full px-3 py-1">
                    🎯 Next: {currentLevel.next}
                  </p>
                </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center">
                    <TreePine className="w-4 h-4 mr-1 text-primary" />
                    Tree (100 pts)
                  </span>
                  <span className={ecoPoints >= 100 ? "text-primary font-semibold" : "text-muted-foreground"}>
                    {ecoPoints >= 100 ? "✅" : "🔒"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center">
                    <Home className="w-4 h-4 mr-1 text-secondary" />
                    Eco-hut (500 pts)
                  </span>
                  <span className={ecoPoints >= 500 ? "text-primary font-semibold" : "text-muted-foreground"}>
                    {ecoPoints >= 500 ? "✅" : "🔒"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center">
                    <Sun className="w-4 h-4 mr-1 text-accent" />
                    Solar panel (1000 pts)
                  </span>
                  <span className={ecoPoints >= 1000 ? "text-primary font-semibold" : "text-muted-foreground"}>
                    {ecoPoints >= 1000 ? "✅" : "🔒"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Leaderboard */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2 text-accent" />
                Class Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {leaderboard.map((student, index) => (
                  <div 
                    key={student.id}
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-300 hover:scale-105 ${
                      student.name === 'You' 
                        ? 'bg-gradient-to-r from-primary/10 to-secondary/10 border-2 border-primary/30 leaderboard-highlight transform scale-105 shadow-lg' 
                        : 'bg-muted/20 hover:bg-muted/40 border border-muted/30'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 hover:scale-110 ${
                        index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-white animate-pulse-soft' :
                        index === 1 ? 'bg-gradient-to-r from-gray-300 to-gray-400 text-white' :
                        index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-500 text-white' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                      </div>
                      <span className={`font-medium ${student.name === 'You' ? 'text-primary' : ''}`}>
                        {student.name}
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
              <CardTitle className="flex items-center">
                <Award className="w-5 h-5 mr-2 text-accent" />
                My Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 gap-3">
                  {badges.map((badge, index) => (
                    <Badge 
                      key={index}
                      variant="outline"
                      className="justify-center p-3 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-primary/30 text-primary font-semibold text-sm hover:scale-105 transition-all duration-300 sparkle animate-pulse-soft"
                    >
                      {badge}
                    </Badge>
                  ))}
                  {Array.from({ length: Math.max(0, 4 - badges.length) }).map((_, index) => (
                    <Badge 
                      key={`locked-${index}`}
                      variant="outline" 
                      className="justify-center p-3 bg-muted/10 border-dashed border-muted/30 text-muted-foreground hover:border-primary/20 transition-all duration-300"
                    >
                      🔒 Unlock at {100 + (badges.length + index) * 50} pts
                    </Badge>
                  ))}
                </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <QuizModal 
        isOpen={showQuizModal}
        onClose={() => setShowQuizModal(false)}
        onComplete={handleQuizComplete}
      />
      <ChallengeUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleChallengeUpload}
      />
    </div>
  );
};

export default StudentDashboard;