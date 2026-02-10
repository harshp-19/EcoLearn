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
  const [correctCount, setCorrectCount] = useState(0);

  const question = quizQuestions[currentQuestion];

  const handleAnswerSelect = (optionId: string) => {
    setSelectedAnswer(optionId);
  };

  const handleSubmit = () => {
    const correct = question.options.find(opt => opt.id === selectedAnswer)?.correct || false;
    setIsCorrect(correct);
    if (correct) setCorrectCount(prev => prev + 1);
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      const passed = correctCount >= Math.ceil(quizQuestions.length / 2);
      onComplete(passed);
      handleReset();
    }
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
    setCorrectCount(0);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-background max-w-2xl" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl font-bold">
            <Target className="w-7 h-7 mr-3 text-primary animate-bounce-gentle" />
            🧠 Plastic Pollution Quiz Challenge!
          </DialogTitle>
          <p className="text-center text-muted-foreground mt-2">Test your eco-knowledge and earn rewards! 🌟</p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="flex items-center space-x-3 bg-muted/30 rounded-xl p-4">
            <span className="text-sm font-bold text-primary">Question {currentQuestion + 1} of {quizQuestions.length} 🎯</span>
            <div className="flex-1 bg-muted rounded-full h-3 overflow-hidden">
              <div 
                className="h-3 rounded-full progress-glow transition-all duration-500 ease-out"
                style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
              />
            </div>
            <span className="text-xs font-medium text-muted-foreground">{Math.round(((currentQuestion + 1) / quizQuestions.length) * 100)}%</span>
          </div>

          {/* Question */}
          <Card className="border-primary/20">
            <CardContent className="p-6">
              <h3 className="text-xl font-bold mb-6 text-center bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent animate-pulse-soft">
                🤔 {question.question}
              </h3>

              <div className="grid grid-cols-1 gap-3">
                {question.options.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => !showResult && handleAnswerSelect(option.id)}
                    disabled={showResult}
                    className={`p-4 text-left rounded-xl border-2 transition-all duration-300 hover:scale-102 ${
                      showResult
                        ? option.correct
                          ? 'border-green-500 bg-gradient-to-r from-green-50 to-green-100 text-green-800 animate-pulse-soft shadow-lg'
                          : selectedAnswer === option.id && !option.correct
                          ? 'border-red-500 bg-gradient-to-r from-red-50 to-red-100 text-red-800'
                          : 'border-muted bg-muted/20 text-muted-foreground'
                        : selectedAnswer === option.id
                        ? 'border-primary bg-gradient-to-r from-primary/10 to-secondary/10 text-primary font-semibold transform scale-105 shadow-lg'
                        : 'border-muted/40 hover:border-primary/50 hover:bg-primary/5 hover:shadow-md'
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
                <div className={`mt-6 p-6 rounded-xl text-center border-2 transition-all duration-500 ${
                  isCorrect 
                    ? 'bg-gradient-to-r from-green-50 via-green-100 to-emerald-50 border-green-300 animate-pulse-soft shadow-lg' 
                    : 'bg-gradient-to-r from-red-50 via-red-100 to-pink-50 border-red-300'
                }`}>
                  <div className="flex items-center justify-center mb-3">
                    {isCorrect ? (
                      <div className="flex items-center">
                        <CheckCircle className="w-10 h-10 text-green-600 mr-3 animate-bounce-gentle" />
                        <span className="text-2xl font-bold text-green-800">
                          🎉 AWESOME! 🌟
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <XCircle className="w-10 h-10 text-red-600 mr-3" />
                        <span className="text-2xl font-bold text-red-800">
                          😔 Not quite!
                        </span>
                      </div>
                    )}
                  </div>
                  <p className={`text-lg font-medium ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                    {isCorrect 
                      ? '🏆 Perfect! You earned 5 eco-points! Keep up the amazing work! 💪' 
                      : '💡 Don\'t worry! Every mistake is a learning opportunity. Review and try again! 🌱'
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={handleClose} className="hover:scale-105 transition-all duration-300">
              ❌ Close Quiz
            </Button>
            <div className="space-x-3">
              {!showResult ? (
                <Button 
                  onClick={handleSubmit}
                  disabled={!selectedAnswer}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ✅ Submit Answer
                </Button>
              ) : (
                <Button 
                  onClick={handleNext}
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                >
                  {currentQuestion < quizQuestions.length - 1 ? '➡️ Next Question' : '🏁 Complete Quiz!'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};