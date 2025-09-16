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
  const [badges, setBadges] = useState(['First Steps', 'Quiz Master']);
  const [completedQuizzes, setCompletedQuizzes] = useState(3);
  const [approvedChallenges, setApprovedChallenges] = useState(2);

  const leaderboard: Student[] = [
    { id: 1, name: 'Alex Chen', points: 245 },
    { id: 2, name: 'Maria Garcia', points: 189 },
    { id: 3, name: 'You', points: ecoPoints },
    { id: 4, name: 'David Kim', points: 76 },
    { id: 5, name: 'Sarah Johnson', points: 52 }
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
      toast({
        title: "🎉 Correct Answer!",
        description: "+5 eco-points earned",
      });
      
      // Check for new badges
      if (completedQuizzes + 1 === 5 && !badges.includes('Quiz Expert')) {
        setBadges(prev => [...prev, 'Quiz Expert']);
        toast({
          title: "🏆 New Badge Unlocked!",
          description: "Quiz Expert - Complete 5 quizzes",
        });
      }
    } else {
      toast({
        title: "❌ Incorrect",
        description: "Try again to earn points!",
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
            <div className="flex items-center space-x-2 bg-primary/10 rounded-full px-4 py-2">
              <Trophy className="w-5 h-5 text-primary" />
              <span className="font-bold text-primary">{ecoPoints} pts</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <img 
                src={studentAvatar} 
                alt="Student" 
                className="w-10 h-10 rounded-full border-2 border-primary/20"
              />
              <div className="hidden md:block">
                <p className="font-semibold">Alex Student</p>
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
              <div className="relative mb-4">
                <img 
                  src={lessonPoster} 
                  alt="Lesson thumbnail"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-lg">
                  <Button 
                    size="lg" 
                    className="bg-white/90 text-primary hover:bg-white transform hover:scale-105 transition-all duration-300"
                  >
                    <Play className="w-6 h-6 mr-2" />
                    Watch Lesson (2:40)
                  </Button>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => setShowQuizModal(true)}
                  className="flex-1 btn-eco"
                >
                  <Target className="w-4 h-4 mr-2" />
                  Take Quiz (+5 pts)
                </Button>
                <Button 
                  onClick={() => setShowUploadModal(true)}
                  variant="outline"
                  className="flex-1 border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Challenge Photo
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
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{completedQuizzes}</div>
                  <p className="text-sm text-muted-foreground">Quizzes Completed</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-2">{approvedChallenges}</div>
                  <p className="text-sm text-muted-foreground">Challenges Approved</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-accent mb-2">{badges.length}</div>
                  <p className="text-sm text-muted-foreground">Badges Earned</p>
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
                <div className="text-2xl font-bold text-primary mb-2">{currentLevel.name}</div>
                <div className="relative">
                  <Progress value={currentLevel.progress} className="h-3" />
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/40 rounded-full progress-glow" 
                       style={{ width: `${currentLevel.progress}%` }} />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Next: {currentLevel.next}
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
                    className={`flex items-center justify-between p-3 rounded-lg transition-all duration-300 ${
                      student.name === 'You' 
                        ? 'bg-primary/10 border border-primary/20 transform scale-105' 
                        : 'bg-muted/30'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        index === 0 ? 'bg-yellow-500 text-white' :
                        index === 1 ? 'bg-gray-400 text-white' :
                        index === 2 ? 'bg-orange-500 text-white' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {index + 1}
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
              <div className="grid grid-cols-2 gap-2">
                {badges.map((badge, index) => (
                  <Badge 
                    key={index}
                    variant="outline"
                    className="justify-center p-2 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20 text-primary animate-pulse-soft"
                  >
                    {badge}
                  </Badge>
                ))}
                {badges.length < 4 && (
                  <Badge 
                    variant="outline" 
                    className="justify-center p-2 bg-muted/20 border-dashed text-muted-foreground"
                  >
                    Locked
                  </Badge>
                )}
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