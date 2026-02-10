import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Camera, X, CheckCircle } from 'lucide-react';

interface ChallengeUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File) => void;
}

export const ChallengeUploadModal = ({ isOpen, onClose, onUpload }: ChallengeUploadModalProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const challenges = [
    { id: 1, title: 'Say No to Plastic Bag', description: 'Use a cloth bag for shopping and show your eco-choice', points: 20 },
    { id: 2, title: 'Plastic-Free Day', description: 'Avoid all single-use plastics for a day and document it', points: 25 },
    { id: 3, title: 'Steel Bottle Switch', description: 'Replace plastic bottle with reusable steel bottle', points: 15 },
    { id: 4, title: 'Proper Waste Sorting', description: 'Sort plastic waste correctly for recycling', points: 18 },
    { id: 5, title: 'Create Plastic Alternative', description: 'Make or find creative alternatives to plastic items', points: 22 }
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (selectedFile && description.trim()) {
      onUpload(selectedFile);
      handleReset();
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setDescription('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const removeFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-background max-w-3xl max-h-[90vh] overflow-y-auto" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl font-bold">
            <Camera className="w-7 h-7 mr-3 text-secondary animate-bounce-gentle" />
            📸 Challenge Upload Zone!
          </DialogTitle>
          <p className="text-center text-muted-foreground mt-2">Share your eco-action for teacher approval! 🌱</p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Available Challenges */}
          <div className="bg-gradient-to-r from-secondary/5 to-accent/5 rounded-xl p-6 border border-secondary/20">
            <h3 className="font-bold text-lg mb-4 text-center eco-gradient bg-clip-text text-transparent">🌟 Choose Your Eco-Mission! 🌟</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {challenges.map((challenge) => (
                <Card key={challenge.id} className="border-secondary/30 hover:border-secondary hover:shadow-lg transition-all duration-300 hover:scale-105 group">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-sm group-hover:text-secondary transition-colors">{challenge.title}</h4>
                      <span className="text-xs bg-gradient-to-r from-secondary to-accent text-white font-bold px-3 py-1 rounded-full animate-pulse-soft">
                        🌟 +{challenge.points} pts
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{challenge.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* File Upload Area */}
          <div className="bg-gradient-to-r from-accent/5 to-primary/5 rounded-xl p-6 border border-accent/20">
            <h3 className="font-bold text-lg mb-4 text-center">📤 Upload Your Proof! 📤</h3>
            <div
              className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 hover:scale-102 ${
                dragActive
                  ? 'border-secondary bg-gradient-to-r from-secondary/10 to-secondary/20 shadow-lg'
                  : selectedFile
                  ? 'border-green-500 bg-gradient-to-r from-green-50 to-emerald-50 shadow-lg animate-pulse-soft'
                  : 'border-accent/40 hover:border-accent hover:bg-accent/5 hover:shadow-md'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              
              {previewUrl ? (
                <div className="relative">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="max-w-full max-h-64 mx-auto rounded-lg shadow-lg"
                  />
                  <Button
                    onClick={removeFile}
                    variant="outline"
                    size="sm"
                    className="absolute top-2 right-2 bg-white/90 hover:bg-white"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                  <div className="flex items-center justify-center mt-4 text-green-600 animate-bounce-gentle">
                    <CheckCircle className="w-6 h-6 mr-2" />
                    <span className="font-bold text-lg">🎉 Photo ready for upload! 🚀</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="w-16 h-16 mx-auto text-accent animate-bounce-gentle" />
                  <div>
                    <p className="text-xl font-bold eco-gradient bg-clip-text text-transparent">📸 Drop your photo here!</p>
                    <p className="text-muted-foreground font-medium">or click to browse files ✨</p>
                  </div>
                  <Button className="btn-playful border-accent text-white">
                    <Upload className="w-5 h-5 mr-2" />
                    🌟 Choose Photo
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl p-6 border border-primary/20">
            <h3 className="font-bold text-lg mb-4 text-center">✍️ Tell Your Eco-Story! ✍️</h3>
            <Textarea
              placeholder="🌱 Share your eco-adventure! What plastic did you avoid? How did you use alternatives? Make it inspiring! ✨"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-32 bg-white/70 backdrop-blur-sm border-primary/30 focus:border-secondary hover:border-secondary/50 transition-all duration-300 text-base"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between pt-6">
            <Button variant="outline" onClick={handleClose} className="hover:scale-105 transition-all duration-300">
              ❌ Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!selectedFile || !description.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Upload className="w-5 h-5 mr-2" />
              🚀 Submit Challenge!
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};