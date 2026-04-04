import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Trophy, ShoppingBag, Palette, User, Tag, Check, Lock, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '@/lib/authStore';
import { getStudentPoints, addPoints, onStoreUpdate } from '@/lib/submissionStore';
import { ALL_REWARDS, getUnlockedRewards, purchaseReward, equipReward, unequipCategory, getActiveEquipment, type RewardItem } from '@/lib/rewardsStore';
import { toast } from 'sonner';

const BASE_POINTS = 85;

const categoryIcons = {
  theme: Palette,
  avatar: User,
  title: Tag,
};

const categoryLabels = {
  theme: '🎨 Themes',
  avatar: '🧑 Avatars',
  title: '🏷️ Titles',
};

const RewardsStore = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const userName = user?.name || 'Aarav';

  const [ecoPoints, setEcoPoints] = useState(() => getStudentPoints(userName, 0) || BASE_POINTS);
  const [unlockedRewards, setUnlockedRewards] = useState<string[]>(() => getUnlockedRewards(userName));
  const [activeEquipment, setActiveEquipment] = useState(() => getActiveEquipment(userName));
  const [justPurchased, setJustPurchased] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setEcoPoints(getStudentPoints(userName, 0) || BASE_POINTS);
    setUnlockedRewards(getUnlockedRewards(userName));
    setActiveEquipment(getActiveEquipment(userName));
  }, [userName]);

  useEffect(() => {
    refresh();
    const unsub = onStoreUpdate(refresh);
    return unsub;
  }, [refresh]);

  const handlePurchase = (reward: RewardItem) => {
    const result = purchaseReward(userName, reward.id, ecoPoints);
    if (result.success) {
      addPoints(userName, -reward.cost);
      setJustPurchased(reward.id);
      setTimeout(() => setJustPurchased(null), 1500);
      toast.success(`${reward.icon} ${reward.name} unlocked!`, { description: `${reward.cost} eco-points spent` });
      refresh();
    } else {
      toast.error(result.error || 'Purchase failed');
    }
  };

  const handleEquip = (reward: RewardItem) => {
    equipReward(userName, reward.id);
    toast.success(`${reward.icon} ${reward.name} equipped!`);
    refresh();
  };

  const isActive = (reward: RewardItem) => {
    if (reward.category === 'theme') return activeEquipment.activeTheme === reward.id;
    if (reward.category === 'avatar') return activeEquipment.activeAvatar === reward.id;
    return activeEquipment.activeTitle === reward.id;
  };

  const renderRewardCard = (reward: RewardItem) => {
    const owned = unlockedRewards.includes(reward.id);
    const active = isActive(reward);
    const canAfford = ecoPoints >= reward.cost;
    const wasPurchased = justPurchased === reward.id;

    return (
      <Card key={reward.id} className={`transition-all duration-300 hover:scale-[1.02] ${wasPurchased ? 'celebration ring-2 ring-primary' : ''} ${active ? 'ring-2 ring-primary/50 bg-primary/5' : owned ? 'bg-card' : 'opacity-90'}`}>
        <CardContent className="p-5">
          <div className="text-center mb-3">
            <span className={`text-4xl block mb-2 ${!owned ? 'grayscale opacity-50' : ''} transition-all`}>
              {reward.icon}
            </span>
            <h3 className="font-bold text-sm">{reward.name}</h3>
            <p className="text-xs text-muted-foreground mt-1">{reward.description}</p>
          </div>

          <div className="flex items-center justify-center mb-3">
            <Badge variant={owned ? 'default' : 'outline'} className={owned ? 'bg-primary/10 text-primary border-primary/20' : ''}>
              {owned ? (
                <><Check className="w-3 h-3 mr-1" /> Owned</>
              ) : (
                <><Trophy className="w-3 h-3 mr-1" /> {reward.cost} pts</>
              )}
            </Badge>
          </div>

          {owned ? (
            <Button size="sm" className="w-full" variant={active ? 'default' : 'outline'}
              onClick={() => handleEquip(reward)} disabled={active}>
              {active ? <><Check className="w-3 h-3 mr-1" /> Active</> : <><Sparkles className="w-3 h-3 mr-1" /> Equip</>}
            </Button>
          ) : (
            <Button size="sm" className="w-full" disabled={!canAfford} onClick={() => handlePurchase(reward)}>
              {canAfford ? <><ShoppingBag className="w-3 h-3 mr-1" /> Redeem</> : <><Lock className="w-3 h-3 mr-1" /> {reward.cost - ecoPoints} more pts</>}
            </Button>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-blue-50 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="icon" onClick={() => navigate('/student')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold eco-gradient bg-clip-text text-transparent flex items-center">
            <ShoppingBag className="w-6 h-6 mr-2 text-primary" /> Rewards Store
          </h1>
        </div>
        <div className="flex items-center space-x-2 bg-primary/10 rounded-full px-4 py-2">
          <Trophy className="w-5 h-5 text-primary" />
          <span className="font-bold text-primary text-lg">{ecoPoints}</span>
          <span className="text-sm text-primary/80">pts</span>
        </div>
      </div>

      <Tabs defaultValue="theme" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 bg-white/50 backdrop-blur">
          {(['theme', 'avatar', 'title'] as const).map(cat => {
            const Icon = categoryIcons[cat];
            return (
              <TabsTrigger key={cat} value={cat} className="flex items-center gap-1.5 data-[state=active]:bg-primary/10 data-[state=active]:text-primary">
                <Icon className="w-4 h-4" /> {categoryLabels[cat]}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {(['theme', 'avatar', 'title'] as const).map(cat => (
          <TabsContent key={cat} value={cat}>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {cat === 'theme' && (
                <Card className={`transition-all duration-300 hover:scale-[1.02] ${!activeEquipment.activeTheme ? 'ring-2 ring-primary/50 bg-primary/5' : ''}`}>
                  <CardContent className="p-5">
                    <div className="text-center mb-3">
                      <span className="text-4xl block mb-2">☀️</span>
                      <h3 className="font-bold text-sm">Default Light</h3>
                      <p className="text-xs text-muted-foreground mt-1">Classic light theme</p>
                    </div>
                    <div className="flex items-center justify-center mb-3">
                      <Badge variant="default" className="bg-primary/10 text-primary border-primary/20">
                        <Check className="w-3 h-3 mr-1" /> Free
                      </Badge>
                    </div>
                    <Button size="sm" className="w-full" variant={!activeEquipment.activeTheme ? 'default' : 'outline'}
                      disabled={!activeEquipment.activeTheme}
                      onClick={() => { unequipCategory(userName, 'theme'); toast.success('☀️ Default Light theme applied!'); refresh(); }}>
                      {!activeEquipment.activeTheme ? <><Check className="w-3 h-3 mr-1" /> Active</> : <><Sparkles className="w-3 h-3 mr-1" /> Apply</>}
                    </Button>
                  </CardContent>
                </Card>
              )}
              {ALL_REWARDS.filter(r => r.category === cat).map(renderRewardCard)}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default RewardsStore;
