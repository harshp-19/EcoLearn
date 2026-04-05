import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Copy, Download, Check, Share2 } from 'lucide-react';
import { toast } from 'sonner';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'badge' | 'quiz' | 'achievement';
  title: string;
  emoji: string;
  userName: string;
  ecoPoints: number;
  description?: string;
}

export const ShareModal = ({ isOpen, onClose, type, title, emoji, userName, ecoPoints, description }: ShareModalProps) => {
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const shareText = type === 'quiz'
    ? `🎉 I just completed the "${title}" quiz on EcoLearn! 🌱\n🏆 Total: ${ecoPoints} ecoPoints\n#EcoLearn #GoGreen`
    : type === 'badge'
      ? `🏆 I earned the "${title}" ${emoji} badge on EcoLearn! 🌱\n💚 ${ecoPoints} ecoPoints\n#EcoLearn #EcoWarrior`
      : `🌟 Achievement unlocked: ${title} ${emoji} on EcoLearn! 🌱\n🏆 ${ecoPoints} ecoPoints\n#EcoLearn`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast.success('Copied to clipboard! 📋');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleDownload = async () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 600;
    canvas.height = 340;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 600, 340);
    grad.addColorStop(0, '#ecfdf5');
    grad.addColorStop(1, '#d1fae5');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(0, 0, 600, 340, 20);
    ctx.fill();

    // Border
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(4, 4, 592, 332, 18);
    ctx.stroke();

    // Emoji
    ctx.font = '48px serif';
    ctx.textAlign = 'center';
    ctx.fillText(emoji, 300, 80);

    // Title
    ctx.font = 'bold 24px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#166534';
    ctx.fillText(title, 300, 130);

    // Username
    ctx.font = '18px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#374151';
    ctx.fillText(`Earned by ${userName}`, 300, 175);

    // Points
    ctx.font = 'bold 28px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#16a34a';
    ctx.fillText(`🏆 ${ecoPoints} ecoPoints`, 300, 230);

    // Branding
    ctx.font = '14px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#6b7280';
    ctx.fillText('🌱 EcoLearn — Gamified Environmental Learning', 300, 300);

    const link = document.createElement('a');
    link.download = `ecolearn-${type}-${title.replace(/\s+/g, '-').toLowerCase()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('Share card downloaded! 🖼️');
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md bg-background">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Share2 className="w-5 h-5 mr-2 text-primary" />
            Share Your Achievement
          </DialogTitle>
          <DialogDescription>Share your progress with friends!</DialogDescription>
        </DialogHeader>

        {/* Preview Card */}
        <div ref={cardRef} className="rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-emerald-50 to-green-100 p-6 text-center">
          <span className="text-5xl block mb-3">{emoji}</span>
          <h3 className="text-lg font-bold text-foreground mb-1">{title}</h3>
          {description && <p className="text-sm text-muted-foreground mb-2">{description}</p>}
          <p className="text-sm text-muted-foreground mb-3">Earned by <strong>{userName}</strong></p>
          <div className="inline-flex items-center gap-1.5 bg-primary/10 rounded-full px-4 py-1.5">
            <span className="text-lg">🏆</span>
            <span className="font-bold text-primary">{ecoPoints} ecoPoints</span>
          </div>
          <p className="text-xs text-muted-foreground mt-3">🌱 EcoLearn</p>
        </div>

        {/* Share text preview */}
        <div className="rounded-xl bg-muted/30 p-3 text-sm text-muted-foreground whitespace-pre-line border border-border/50">
          {shareText}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button className="flex-1" onClick={handleCopy} variant={copied ? 'default' : 'outline'}>
            {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
            {copied ? 'Copied!' : 'Copy Text'}
          </Button>
          <Button className="flex-1" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download Card
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
