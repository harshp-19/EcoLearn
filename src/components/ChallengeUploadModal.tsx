import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Upload, X, CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react';

interface ChallengeUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File, challengeId: number, challengeTitle: string, description: string, points: number) => void;
}

const challenges = [
  { id: 1, title: 'Say No to Plastic Bag', description: 'Use a cloth bag for shopping and show your eco-choice', points: 20 },
  { id: 2, title: 'Plastic-Free Day', description: 'Avoid all single-use plastics for a day and document it', points: 25 },
  { id: 3, title: 'Steel Bottle Switch', description: 'Replace plastic bottle with reusable steel bottle', points: 15 },
  { id: 4, title: 'Proper Waste Sorting', description: 'Sort plastic waste correctly for recycling', points: 18 },
  { id: 5, title: 'Create Plastic Alternative', description: 'Make or find creative alternatives to plastic items', points: 22 },
];

export const ChallengeUploadModal = ({ isOpen, onClose, onUpload }: ChallengeUploadModalProps) => {
  const [step, setStep] = useState<'select' | 'upload'>('select');
  const [selectedChallenge, setSelectedChallenge] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setPreviewUrl(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
  };

  const handleSubmit = () => {
    if (selectedFile && description.trim() && selectedChallenge) {
      const challenge = challenges.find(c => c.id === selectedChallenge)!;
      onUpload(selectedFile, challenge.id, challenge.title, description, challenge.points);
      handleReset();
    }
  };

  const handleReset = () => {
    setStep('select');
    setSelectedChallenge(null);
    setSelectedFile(null);
    setPreviewUrl(null);
    setDescription('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const removeFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-background max-w-lg max-h-[85vh] overflow-y-auto" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {step === 'select' ? '🌿 Choose a Challenge' : '📸 Upload Your Proof'}
          </DialogTitle>
          <DialogDescription>
            {step === 'select'
              ? 'Pick an eco-challenge to complete'
              : `Challenge: ${challenges.find(c => c.id === selectedChallenge)?.title}`}
          </DialogDescription>
        </DialogHeader>

        {step === 'select' ? (
          <div className="space-y-3">
            {challenges.map((challenge) => (
              <Card
                key={challenge.id}
                onClick={() => setSelectedChallenge(challenge.id)}
                className={`cursor-pointer transition-all duration-200 active:scale-[0.98] ${
                  selectedChallenge === challenge.id
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-border hover:border-primary/40'
                }`}
              >
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold text-sm">{challenge.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{challenge.description}</p>
                  </div>
                  <span className="text-xs bg-primary/10 text-primary font-bold px-3 py-1 rounded-full whitespace-nowrap ml-3">
                    +{challenge.points} pts
                  </span>
                </CardContent>
              </Card>
            ))}
            <div className="flex justify-end pt-2">
              <Button
                disabled={!selectedChallenge}
                onClick={() => setStep('upload')}
              >
                Next <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* File Upload Area */}
            <div
              className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragActive
                  ? 'border-primary bg-primary/5'
                  : selectedFile
                  ? 'border-green-500 bg-green-50'
                  : 'border-border hover:border-primary/40'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {previewUrl ? (
                <div className="relative">
                  <img src={previewUrl} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                  <Button
                    onClick={removeFile}
                    variant="outline"
                    size="sm"
                    className="absolute top-1 right-1 h-7 w-7 p-0"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                  <div className="flex items-center justify-center mt-3 text-green-600">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    <span className="text-sm font-medium">Photo ready</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <Upload className="w-10 h-10 mx-auto text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Drag & drop your photo here
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-4 h-4 mr-1" />
                    Browse Files
                  </Button>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                className="hidden"
              />
            </div>

            {/* Description */}
            <Textarea
              placeholder="Describe what you did for this challenge..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-24 text-sm"
            />

            {/* Action Buttons */}
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep('select')}>
                <ArrowLeft className="w-4 h-4 mr-1" /> Back
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!selectedFile || !description.trim()}
              >
                <Upload className="w-4 h-4 mr-1" />
                Submit Challenge
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
