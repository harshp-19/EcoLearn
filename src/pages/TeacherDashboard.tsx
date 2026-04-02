import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  BarChart3, 
  FileText, 
  Filter,
  LogOut,
  Clock,
  Award,
  Target
} from 'lucide-react';
import ecoLearnLogo from '@/assets/ecolearn-logo.jpg';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import {
  getSubmissions,
  updateSubmissionStatus,
  onStoreUpdate,
  type Submission,
} from '@/lib/submissionStore';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userName = (location.state as any)?.userName || 'Neha';
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [showStudentList, setShowStudentList] = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [approveLoadingId, setApproveLoadingId] = useState<string | null>(null);
  const [rejectLoadingId, setRejectLoadingId] = useState<string | null>(null);

  const refreshData = useCallback(() => {
    setSubmissions(getSubmissions());
  }, []);

  useEffect(() => {
    refreshData();
    const unsub = onStoreUpdate(refreshData);
    const onFocus = () => refreshData();
    window.addEventListener('focus', onFocus);
    const interval = setInterval(refreshData, 5000);
    return () => {
      unsub();
      window.removeEventListener('focus', onFocus);
      clearInterval(interval);
    };
  }, [refreshData]);

  const [classStats] = useState({
    totalStudents: 24,
    averagePoints: 127,
    quizzesTaken: 48,
    challengesApproved: 18,
    badgesAwarded: 35
  });

  const handleApprove = (submissionId: string) => {
    setApproveLoadingId(submissionId);
    setTimeout(() => {
      const result = updateSubmissionStatus(submissionId, 'approved');
      setApproveLoadingId(null);
      if (result) {
        refreshData();
        toast({
          title: "✅ Approved! Points added 🎉",
          description: `${result.studentName} earned +${result.points} eco-points`,
        });
      } else {
        toast({
          title: "Already processed",
          description: "This submission was already handled",
        });
      }
    }, 400);
  };

  const handleReject = (submissionId: string) => {
    setRejectLoadingId(submissionId);
    setTimeout(() => {
      const result = updateSubmissionStatus(submissionId, 'rejected');
      setRejectLoadingId(null);
      if (result) {
        refreshData();
        toast({
          title: "❌ Challenge Rejected",
          description: "Feedback sent to student",
          variant: "destructive"
        });
      }
    }, 400);
  };

  const handleApproveAll = () => {
    const pending = submissions.filter(s => s.status === 'pending');
    pending.forEach(sub => updateSubmissionStatus(sub.id, 'approved'));
    refreshData();
    toast({
      title: "✅ All Challenges Approved!",
      description: `${pending.length} challenges approved, students earned eco-points`,
    });
  };

  const handleLogout = () => {
    import('@/lib/authStore').then(({ logout: logoutFn }) => logoutFn());
    navigate('/');
  };

  const pendingSubmissions = submissions.filter(sub => sub.status === 'pending');
  const approvedCount = submissions.filter(sub => sub.status === 'approved').length;

  const handleExportReport = () => {
    const report = [
      `EcoLearn Class Report`,
      `Generated: ${new Date().toLocaleDateString()}`,
      ``,
      `Total Students: ${classStats.totalStudents}`,
      `Average Points: ${classStats.averagePoints}`,
      `Quizzes Taken: ${classStats.quizzesTaken}`,
      `Challenges Approved: ${classStats.challengesApproved}`,
      `Badges Awarded: ${classStats.badgesAwarded}`,
      ``,
      `--- Submissions ---`,
      ...submissions.map(s => `${s.studentName} | ${s.challengeTitle} | ${s.status} | ${new Date(s.createdAt).toLocaleDateString()}`),
    ].join('\n');
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'class-report.txt';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "📄 Report Exported!", description: "Class report has been downloaded" });
  };

  const handleFilterSubmissions = () => {
    const order: Array<'all' | 'pending' | 'approved' | 'rejected'> = ['all', 'pending', 'approved', 'rejected'];
    setFilterStatus(prev => {
      const next = order[(order.indexOf(prev) + 1) % order.length];
      toast({
        title: `🔍 Filter: ${next.charAt(0).toUpperCase() + next.slice(1)}`,
        description: next === 'all' ? 'Showing pending submissions' : `Showing ${next} submissions only`,
      });
      return next;
    });
  };

  const displayedSubmissions = filterStatus === 'all'
    ? submissions.filter(s => s.status === 'pending')
    : submissions.filter(s => s.status === filterStatus);

  const formatTime = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-teal-50 to-green-50">
      {/* Header */}
      <header className="glass-card m-4 mb-6">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-4">
            <img src={ecoLearnLogo} alt="EcoLearn" className="w-10 h-10" />
            <div>
              <h1 className="text-2xl font-bold forest-gradient bg-clip-text text-transparent">
                EcoLearn Teacher Portal
              </h1>
              <p className="text-sm text-muted-foreground">Environmental Education Management</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <p className="font-semibold">Prof. {userName}</p>
                <p className="text-sm text-muted-foreground">Environmental Science</p>
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-secondary/20 bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                {userName[0]?.toUpperCase()}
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
          {/* Pending Submissions */}
          <Card className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-secondary" />
                  {filterStatus === 'all' ? 'Pending' : filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)} Submissions ({displayedSubmissions.length})
                </CardTitle>
                {filterStatus !== 'all' && (
                  <button
                    onClick={() => setFilterStatus('all')}
                    className="mt-1 text-xs text-muted-foreground hover:text-foreground underline"
                  >
                    Clear filter
                  </button>
                )}
              </div>
              {pendingSubmissions.length > 0 && filterStatus === 'all' && (
                <Button 
                  onClick={handleApproveAll}
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve All
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {displayedSubmissions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No {filterStatus === 'all' ? 'pending' : filterStatus} submissions</p>
                  <p className="text-sm">{filterStatus === 'all' ? 'All caught up! 🎉' : 'Try a different filter'}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedSubmissions.map((submission) => (
                    <div 
                      key={submission.id}
                      className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 bg-white/50 rounded-lg border border-white/20 hover:bg-white/70 transition-all duration-300"
                    >
                      <div className="flex items-center space-x-4 mb-4 md:mb-0">
                        {submission.imageDataUrl ? (
                          <img src={submission.imageDataUrl} alt="Submission" className="w-16 h-16 rounded-lg object-cover border-2 border-primary/20" />
                        ) : (
                          <div className="w-16 h-16 rounded-lg border-2 border-primary/20 bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                            {submission.studentName[0]}
                          </div>
                        )}
                        <div>
                          <h4 className="font-semibold text-lg">{submission.studentName}</h4>
                          <p className="text-muted-foreground font-medium">{submission.challengeTitle}</p>
                          <p className="text-sm text-muted-foreground line-clamp-1">{submission.description}</p>
                          <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatTime(submission.createdAt)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 w-full md:w-auto">
                        <span className="text-sm font-bold text-primary mr-2">+{submission.points} pts</span>
                        {submission.status === 'pending' ? (
                          <>
                            <Button
                              onClick={() => handleApprove(submission.id)}
                              disabled={approveLoadingId === submission.id}
                              className="flex-1 md:flex-none bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              {approveLoadingId === submission.id ? 'Approving...' : 'Approve'}
                            </Button>
                            <Button
                              onClick={() => handleReject(submission.id)}
                              disabled={rejectLoadingId === submission.id}
                              variant="outline"
                              className="flex-1 md:flex-none border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              {rejectLoadingId === submission.id ? 'Rejecting...' : 'Reject'}
                            </Button>
                          </>
                        ) : (
                          <Badge variant="outline" className={
                            submission.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }>
                            {submission.status === 'approved' ? '✅ Approved' : '❌ Rejected'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Class Performance Overview */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-accent" />
                Class Performance Snapshot
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{classStats.totalStudents}</div>
                  <p className="text-sm text-muted-foreground">Total Students</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-secondary mb-2">{classStats.averagePoints}</div>
                  <p className="text-sm text-muted-foreground">Avg Points</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-accent mb-2">{classStats.quizzesTaken}</div>
                  <p className="text-sm text-muted-foreground">Quizzes Taken</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">{classStats.challengesApproved + approvedCount}</div>
                  <p className="text-sm text-muted-foreground">Challenges Done</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-500 mb-2">{classStats.badgesAwarded}</div>
                  <p className="text-sm text-muted-foreground">Badges Awarded</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {submissions.filter(s => s.status !== 'pending').slice(0, 5).map((sub) => (
                  <div key={sub.id} className={`flex items-center space-x-3 p-3 rounded-lg border ${
                    sub.status === 'approved' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                  }`}>
                    {sub.status === 'approved' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <div>
                      <p className="font-medium">
                        {sub.studentName}'s "{sub.challengeTitle}" {sub.status === 'approved' ? 'approved' : 'rejected'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {sub.status === 'approved' ? `+${sub.points} eco-points` : 'No points awarded'}
                      </p>
                    </div>
                  </div>
                ))}
                {submissions.filter(s => s.status !== 'pending').length === 0 && (
                  <div className="text-center py-4 text-muted-foreground">
                    <p className="text-sm">No recent activity yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="w-5 h-5 mr-2 text-secondary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start border-primary/20 hover:bg-primary/10"
                onClick={handleExportReport}
              >
                <FileText className="w-4 h-4 mr-2" />
                Export Class Report
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start border-secondary/20 hover:bg-secondary/10"
                onClick={() => setShowStudentList(prev => !prev)}
              >
                <Users className="w-4 h-4 mr-2" />
                View All Students
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start border-accent/20 hover:bg-accent/10"
                onClick={handleFilterSubmissions}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filter: {filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)}
              </Button>
            </CardContent>
          </Card>

          {showStudentList && (
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2 text-secondary" />
                  All Students
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { name: 'Arjun', points: 245, quizzes: 8 },
                    { name: 'Jiya', points: 189, quizzes: 6 },
                    { name: 'Riya', points: 156, quizzes: 5 },
                    { name: 'Rohan', points: 134, quizzes: 4 },
                    { name: 'Aarav', points: 90, quizzes: 3 },
                    { name: 'Priya', points: 78, quizzes: 3 },
                    { name: 'Kabir', points: 65, quizzes: 2 },
                    { name: 'Ananya', points: 52, quizzes: 2 },
                  ].map((student, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-muted/30">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                          {student.name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{student.name}</p>
                          <p className="text-xs text-muted-foreground">{student.quizzes} quizzes completed</p>
                        </div>
                      </div>
                      <span className="font-bold text-primary text-sm">{student.points} pts</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Today's Summary */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Today's Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Submissions Reviewed</span>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  {approvedCount} approved
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Pending</span>
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                  {pendingSubmissions.length} remaining
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Submissions</span>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  {submissions.length} total
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Top Performers */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Award className="w-5 h-5 mr-2 text-accent" />
                Top Performers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { name: 'Arjun', points: 245, badge: '🥇' },
                  { name: 'Jiya', points: 189, badge: '🥈' },
                  { name: 'Riya', points: 156, badge: '🥉' },
                  { name: 'Rohan', points: 134, badge: '🏆' }
                ].map((student, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-white/30 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{student.badge}</span>
                      <span className="font-medium text-sm">{student.name}</span>
                    </div>
                    <span className="font-bold text-primary text-sm">{student.points} pts</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
