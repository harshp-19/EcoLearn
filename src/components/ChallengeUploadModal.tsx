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
      <DialogContent className="glass-card max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Camera className="w-6 h-6 mr-2 text-secondary" />
            Submit Plastic-Free Challenge
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Available Challenges */}
          <div>
            <h3 className="font-semibold mb-3">Available Challenges</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {challenges.map((challenge) => (
                <Card key={challenge.id} className="border-secondary/20 hover:border-secondary/40 transition-all duration-300">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-sm">{challenge.title}</h4>
                      <span className="text-xs bg-secondary/10 text-secondary font-medium px-2 py-1 rounded">
                        +{challenge.points} pts
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{challenge.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* File Upload Area */}
          <div>
            <h3 className="font-semibold mb-3">Upload Your Photo</h3>
            <div
              className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
                dragActive
                  ? 'border-secondary bg-secondary/10'
                  : selectedFile
                  ? 'border-green-400 bg-green-50'
                  : 'border-muted-foreground/30 hover:border-secondary/50 hover:bg-secondary/5'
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
                  <div className="flex items-center justify-center mt-4 text-green-600">
                    <CheckCircle className="w-5 h-5 mr-2" />
                    <span className="font-medium">Photo ready for upload!</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
                  <div>
                    <p className="text-lg font-medium">Drop your photo here</p>
                    <p className="text-muted-foreground">or click to browse files</p>
                  </div>
                  <Button variant="outline" className="border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground">
                    <Upload className="w-4 h-4 mr-2" />
                    Choose Photo
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-3">Describe Your Action</h3>
            <Textarea
              placeholder="Tell us about your plastic-free action... Which plastic item did you avoid? How did you use alternatives instead?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-24 bg-white/50 backdrop-blur-sm border-white/20 focus:border-secondary/50"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!selectedFile || !description.trim()}
              className="bg-gradient-to-r from-secondary to-secondary-light hover:from-secondary-light hover:to-secondary text-white"
            >
              <Upload className="w-4 h-4 mr-2" />
              Submit Challenge
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};