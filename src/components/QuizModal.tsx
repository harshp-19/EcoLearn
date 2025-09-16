import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, XCircle, Target } from 'lucide-react';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (correct: boolean) => void;
}

const quizQuestions = [
  {
    question: "Which of these is eco-friendly?",
    options: [
      { id: 'A', text: 'Plastic bag', correct: false },
      { id: 'B', text: 'Cloth bag', correct: true },
      { id: 'C', text: 'Throwing bottle in street', correct: false },
      { id: 'D', text: 'Single-use plastic bottle', correct: false }
    ]
  },
  {
    question: "What are microplastics?",
    options: [
      { id: 'A', text: 'Very small plastic pieces that pollute water and food', correct: true },
      { id: 'B', text: 'New type of biodegradable plastic', correct: false },
      { id: 'C', text: 'Plastic that helps the environment', correct: false },
      { id: 'D', text: 'Plastic made from plants only', correct: false }
    ]
  },
  {
    question: "Which animals are most harmed by ocean plastic pollution?",
    options: [
      { id: 'A', text: 'Land animals only', correct: false },
      { id: 'B', text: 'Birds that fly high', correct: false },
      { id: 'C', text: 'Sea turtles, fish, and marine mammals', correct: true },
      { id: 'D', text: 'Domestic pets', correct: false }
    ]
  }
];

export const QuizModal = ({ isOpen, onClose, onComplete }: QuizModalProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const question = quizQuestions[currentQuestion];

  const handleAnswerSelect = (optionId: string) => {
    setSelectedAnswer(optionId);
  };

  const handleSubmit = () => {
    const correct = question.options.find(opt => opt.id === selectedAnswer)?.correct || false;
    setIsCorrect(correct);
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      onComplete(isCorrect);
      handleReset();
    }
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glass-card max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            <Target className="w-6 h-6 mr-2 text-primary" />
            Plastic Pollution Knowledge Quiz
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">Question {currentQuestion + 1} of {quizQuestions.length}</span>
            <div className="flex-1 bg-muted rounded-full h-2">
              <div 
                className="h-2 rounded-full progress-glow transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <Card className="border-primary/20">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-6 text-center">
                {question.question}
              </h3>

              <div className="grid grid-cols-1 gap-3">
                {question.options.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => !showResult && handleAnswerSelect(option.id)}
                    disabled={showResult}
                    className={`p-4 text-left rounded-lg border-2 transition-all duration-300 ${
                      showResult
                        ? option.correct
                          ? 'border-green-500 bg-green-50 text-green-800'
                          : selectedAnswer === option.id && !option.correct
                          ? 'border-red-500 bg-red-50 text-red-800'
                          : 'border-muted bg-muted/30 text-muted-foreground'
                        : selectedAnswer === option.id
                        ? 'border-primary bg-primary/10 text-primary font-semibold transform scale-105'
                        : 'border-muted hover:border-primary/50 hover:bg-primary/5'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>
                        <strong>{option.id}.</strong> {option.text}
                      </span>
                      {showResult && (
                        <div>
                          {option.correct ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : selectedAnswer === option.id ? (
                            <XCircle className="w-5 h-5 text-red-600" />
                          ) : null}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {/* Result Feedback */}
              {showResult && (
                <div className={`mt-6 p-4 rounded-lg text-center ${
                  isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                }`}>
                  <div className="flex items-center justify-center mb-2">
                    {isCorrect ? (
                      <CheckCircle className="w-8 h-8 text-green-600 mr-2" />
                    ) : (
                      <XCircle className="w-8 h-8 text-red-600 mr-2" />
                    )}
                    <span className={`text-lg font-semibold ${
                      isCorrect ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {isCorrect ? 'Correct! 🎉' : 'Incorrect! 😔'}
                    </span>
                  </div>
                  <p className={`text-sm ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                    {isCorrect 
                      ? 'Great job! You earned 5 eco-points.' 
                      : 'Don\'t worry, keep learning! Review the lesson and try again.'
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={handleClose}>
              Close Quiz
            </Button>
            <div className="space-x-2">
              {!showResult ? (
                <Button 
                  onClick={handleSubmit}
                  disabled={!selectedAnswer}
                  className="btn-eco"
                >
                  Submit Answer
                </Button>
              ) : (
                <Button 
                  onClick={handleNext}
                  className="btn-eco"
                >
                  {currentQuestion < quizQuestions.length - 1 ? 'Next Question' : 'Complete Quiz'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};