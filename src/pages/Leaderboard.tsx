import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Trophy, Users, Globe, UserPlus, TrendingUp, TrendingDown, Minus, Crown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '@/lib/authStore';
import { getStudentPoints, onStoreUpdate } from '@/lib/submissionStore';
import {
  getGlobalLeaderboard, getWeeklyLeaderboard, getFriendsLeaderboard,
  addFriendByName, type LeaderboardEntry,
} from '@/lib/leaderboardStore';
import { toast } from 'sonner';

const BASE_POINTS = 85;

const rankEmojis = ['🥇', '🥈', '🥉'];

const Leaderboard = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const userId = user?.userId || '';
  const userName = user?.name || 'Aarav';
  const userAvatar = user?.avatar || '';
  const ecoPoints = getStudentPoints(userName, 0) || BASE_POINTS;

  const [globalBoard, setGlobalBoard] = useState<LeaderboardEntry[]>([]);
  const [weeklyBoard, setWeeklyBoard] = useState<LeaderboardEntry[]>([]);
  const [friendsBoard, setFriendsBoard] = useState<LeaderboardEntry[]>([]);
  const [friendInput, setFriendInput] = useState('');

  const refresh = useCallback(() => {
    const pts = getStudentPoints(userName, 0) || BASE_POINTS;
    setGlobalBoard(getGlobalLeaderboard(userId, userName, pts, userAvatar));
    setWeeklyBoard(getWeeklyLeaderboard(userId, userName, pts, userAvatar));
    setFriendsBoard(getFriendsLeaderboard(userId, userId, userName, pts, userAvatar));
  }, [userId, userName, userAvatar]);

  useEffect(() => {
    refresh();
    const unsub = onStoreUpdate(refresh);
    return unsub;
  }, [refresh]);

  const handleAddFriend = () => {
    if (!friendInput.trim()) return;
    const pts = getStudentPoints(userName, 0) || BASE_POINTS;
    const result = addFriendByName(userId, friendInput.trim(), userId, userName, pts, userAvatar);
    if (result.success) {
      toast.success(`Added ${result.friendEntry?.name} as friend!`);
      setFriendInput('');
      refresh();
    } else {
      toast.error('User not found on leaderboard');
    }
  };

  const getRankChange = (entry: LeaderboardEntry, currentRank: number) => {
    if (!entry.previousRank) return null;
    const diff = entry.previousRank - currentRank;
    if (diff > 0) return <span className="flex items-center text-xs text-emerald-600"><TrendingUp className="w-3 h-3 mr-0.5" />↑{diff}</span>;
    if (diff < 0) return <span className="flex items-center text-xs text-red-500"><TrendingDown className="w-3 h-3 mr-0.5" />↓{Math.abs(diff)}</span>;
    return <span className="flex items-center text-xs text-muted-foreground"><Minus className="w-3 h-3" /></span>;
  };

  const renderEntry = (entry: LeaderboardEntry, index: number) => {
    const isMe = entry.userId === userId;
    const rank = index + 1;
    return (
      <div key={entry.userId}
        className={`flex items-center justify-between p-3 rounded-xl transition-all duration-200 ${isMe ? 'bg-primary/10 border-2 border-primary/30 leaderboard-highlight' : 'bg-card/50 border border-border/50 hover:bg-card/80'}`}>
        <div className="flex items-center space-x-3">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${rank <= 3 ? 'bg-yellow-100 text-yellow-800' : 'bg-muted text-muted-foreground'}`}>
            {rank <= 3 ? rankEmojis[rank - 1] : rank}
          </div>
          {entry.avatar ? (
            <img src={entry.avatar} alt={entry.name} className="w-8 h-8 rounded-full border border-border" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
              {entry.name[0]?.toUpperCase()}
            </div>
          )}
          <div>
            <span className={`font-medium text-sm ${isMe ? 'text-primary' : ''}`}>
              {entry.name}{isMe ? ' (You)' : ''}
            </span>
            {rank === 1 && <Crown className="w-3 h-3 inline ml-1 text-yellow-500" />}
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {getRankChange(entry, rank)}
          <span className="font-bold text-primary text-sm">{entry.points} pts</span>
        </div>
      </div>
    );
  };

  const myGlobalRank = globalBoard.findIndex(e => e.userId === userId) + 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-blue-50 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="icon" onClick={() => navigate('/student')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold eco-gradient bg-clip-text text-transparent flex items-center">
            <Trophy className="w-6 h-6 mr-2 text-primary" /> Leaderboard
          </h1>
        </div>
        {myGlobalRank > 0 && (
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-sm px-3 py-1.5">
            Your Rank: #{myGlobalRank}
          </Badge>
        )}
      </div>

      {/* Top 3 Podium */}
      {globalBoard.length >= 3 && (
        <Card className="glass-card mb-6">
          <CardContent className="p-6">
            <div className="flex items-end justify-center space-x-4">
              {/* 2nd place */}
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-2xl mb-2 border-2 border-gray-300">
                  {globalBoard[1].avatar ? <img src={globalBoard[1].avatar} className="w-full h-full rounded-full" /> : '🥈'}
                </div>
                <p className="text-xs font-semibold truncate max-w-[80px]">{globalBoard[1].name}</p>
                <p className="text-xs text-muted-foreground font-bold">{globalBoard[1].points} pts</p>
                <div className="h-16 w-20 bg-gray-200/50 rounded-t-lg mt-2 flex items-center justify-center font-bold text-gray-500">2nd</div>
              </div>
              {/* 1st place */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-yellow-100 flex items-center justify-center text-3xl mb-2 border-2 border-yellow-400 ring-4 ring-yellow-200">
                  {globalBoard[0].avatar ? <img src={globalBoard[0].avatar} className="w-full h-full rounded-full" /> : '🥇'}
                </div>
                <p className="text-xs font-bold truncate max-w-[80px]">{globalBoard[0].name}</p>
                <p className="text-xs text-primary font-bold">{globalBoard[0].points} pts</p>
                <div className="h-24 w-20 bg-yellow-100/50 rounded-t-lg mt-2 flex items-center justify-center font-bold text-yellow-700">
                  <Crown className="w-5 h-5" />
                </div>
              </div>
              {/* 3rd place */}
              <div className="text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-orange-100 flex items-center justify-center text-2xl mb-2 border-2 border-orange-300">
                  {globalBoard[2].avatar ? <img src={globalBoard[2].avatar} className="w-full h-full rounded-full" /> : '🥉'}
                </div>
                <p className="text-xs font-semibold truncate max-w-[80px]">{globalBoard[2].name}</p>
                <p className="text-xs text-muted-foreground font-bold">{globalBoard[2].points} pts</p>
                <div className="h-12 w-20 bg-orange-100/50 rounded-t-lg mt-2 flex items-center justify-center font-bold text-orange-600">3rd</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="global" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 bg-white/50 backdrop-blur">
          <TabsTrigger value="global" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Globe className="w-4 h-4 mr-1.5" /> Global
          </TabsTrigger>
          <TabsTrigger value="weekly" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Trophy className="w-4 h-4 mr-1.5" /> Weekly
          </TabsTrigger>
          <TabsTrigger value="friends" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
            <Users className="w-4 h-4 mr-1.5" /> Friends
          </TabsTrigger>
        </TabsList>

        <TabsContent value="global">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-sm">All-Time Rankings</CardTitle></CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">{globalBoard.map(renderEntry)}</div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="weekly">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-sm">
                <span>This Week's Rankings</span>
                <Badge variant="outline" className="text-xs">Resets Sunday</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {weeklyBoard.map((entry, i) => (
                    <div key={entry.userId}
                      className={`flex items-center justify-between p-3 rounded-xl ${entry.userId === userId ? 'bg-primary/10 border-2 border-primary/30' : 'bg-card/50 border border-border/50'}`}>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-bold">
                          {i < 3 ? rankEmojis[i] : i + 1}
                        </div>
                        <span className="text-sm font-medium">{entry.name}{entry.userId === userId ? ' (You)' : ''}</span>
                      </div>
                      <span className="font-bold text-primary text-sm">{entry.weeklyPoints} pts</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="friends">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-sm">Friends Rankings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2 mb-4">
                <Input placeholder="Add friend by name..." value={friendInput}
                  onChange={(e) => setFriendInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddFriend()} />
                <Button size="sm" onClick={handleAddFriend}>
                  <UserPlus className="w-4 h-4 mr-1" /> Add
                </Button>
              </div>
              <ScrollArea className="h-[350px]">
                {friendsBoard.length <= 1 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">Add friends to compare rankings!</p>
                    <p className="text-xs mt-1">Try adding: Arjun Patel, Jiya Mehta, Rohan Kumar</p>
                  </div>
                ) : (
                  <div className="space-y-2">{friendsBoard.map(renderEntry)}</div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Leaderboard;
