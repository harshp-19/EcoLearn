import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
    question: 'Which of these is eco-friendly?',
    options: [
      { id: 'A', text: 'Plastic bag', correct: false },
      { id: 'B', text: 'Cloth bag', correct: true },
      { id: 'C', text: 'Throwing bottle in street', correct: false },
      { id: 'D', text: 'Single-use plastic bottle', correct: false },
    ],
  },
  {
    question: 'What are microplastics?',
    options: [
      { id: 'A', text: 'Very small plastic pieces that pollute water and food', correct: true },
      { id: 'B', text: 'New type of biodegradable plastic', correct: false },
      { id: 'C', text: 'Plastic that helps the environment', correct: false },
      { id: 'D', text: 'Plastic made from plants only', correct: false },
    ],
  },
  {
    question: 'Which animals are most harmed by ocean plastic pollution?',
    options: [
      { id: 'A', text: 'Land animals only', correct: false },
      { id: 'B', text: 'Birds that fly high', correct: false },
      { id: 'C', text: 'Sea turtles, fish, and marine mammals', correct: true },
      { id: 'D', text: 'Domestic pets', correct: false },
    ],
  },
];

export const QuizModal = ({ isOpen, onClose, onComplete }: QuizModalProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const currentQuestion = quizQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
  const isLastQuestion = currentQuestionIndex === quizQuestions.length - 1;

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setLastAnswerCorrect(false);
    setCorrectCount(0);
  };

  useEffect(() => {
    if (isOpen) {
      resetQuiz();
    }
  }, [isOpen]);

  const handleAnswerSelect = (optionId: string) => {
    if (!showResult) {
      setSelectedAnswer(optionId);
    }
  };

  const handleSubmit = () => {
    if (!selectedAnswer) return;

    const isCorrectAnswer = currentQuestion.options.find((option) => option.id === selectedAnswer)?.correct ?? false;
    setLastAnswerCorrect(isCorrectAnswer);
    setShowResult(true);
  };

  const handleNext = () => {
    const nextCorrectCount = correctCount + (lastAnswerCorrect ? 1 : 0);

    if (isLastQuestion) {
      const passed = nextCorrectCount >= Math.ceil(quizQuestions.length / 2);
      onComplete(passed);
      resetQuiz();
      return;
    }

    setCorrectCount(nextCorrectCount);
    setCurrentQuestionIndex((prev) => prev + 1);
    setSelectedAnswer(null);
    setShowResult(false);
    setLastAnswerCorrect(false);
  };

  const handleClose = () => {
    resetQuiz();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent
        className="max-w-2xl bg-background"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl font-bold">
            <Target className="mr-3 h-7 w-7 text-primary" />
            Plastic Pollution Quiz
          </DialogTitle>
          <DialogDescription className="mt-2 text-center text-muted-foreground sm:text-left">
            Test your eco-knowledge and complete all {quizQuestions.length} questions.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center space-x-3 rounded-xl bg-muted/30 p-4">
            <span className="text-sm font-bold text-primary">
              Question {currentQuestionIndex + 1} of {quizQuestions.length}
            </span>
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-3 rounded-full bg-primary transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs font-medium text-muted-foreground">{Math.round(progress)}%</span>
          </div>

          <Card className="border-primary/20">
            <CardContent className="p-6">
              <h3 className="mb-6 text-center text-xl font-bold text-foreground">
                {currentQuestion.question}
              </h3>

              <div className="grid grid-cols-1 gap-3">
                {currentQuestion.options.map((option) => (
                  <button
                    key={`${currentQuestionIndex}-${option.id}`}
                    type="button"
                    onClick={() => handleAnswerSelect(option.id)}
                    disabled={showResult}
                    className={`rounded-xl border-2 p-4 text-left transition-colors duration-200 ${
                      showResult
                        ? option.correct
                          ? 'border-primary bg-primary/10 text-foreground'
                          : selectedAnswer === option.id
                            ? 'border-destructive bg-destructive/10 text-foreground'
                            : 'border-muted bg-muted/20 text-muted-foreground'
                        : selectedAnswer === option.id
                          ? 'border-primary bg-primary/10 text-foreground'
                          : 'border-muted/40 bg-background hover:border-primary/50 hover:bg-muted/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span>
                        <strong>{option.id}.</strong> {option.text}
                      </span>
                      {showResult && (
                        <div>
                          {option.correct ? (
                            <CheckCircle className="h-5 w-5 text-primary" />
                          ) : selectedAnswer === option.id ? (
                            <XCircle className="h-5 w-5 text-destructive" />
                          ) : null}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {showResult && (
                <div
                  className={`mt-6 rounded-xl border p-6 text-center ${
                    lastAnswerCorrect
                      ? 'border-primary/30 bg-primary/10 text-foreground'
                      : 'border-destructive/30 bg-destructive/10 text-foreground'
                  }`}
                >
                  <div className="mb-3 flex items-center justify-center">
                    {lastAnswerCorrect ? (
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-8 w-8 text-primary" />
                        <span className="text-xl font-bold">Correct answer!</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <XCircle className="h-8 w-8 text-destructive" />
                        <span className="text-xl font-bold">Incorrect answer</span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {lastAnswerCorrect
                      ? 'Nice work — move to the next question.'
                      : 'Review the correct answer and continue.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-between gap-3">
            <Button type="button" variant="outline" onClick={handleClose}>
              Close Quiz
            </Button>
            {!showResult ? (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={!selectedAnswer}
                className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Submit Answer
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleNext}
                className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
              >
                {isLastQuestion ? 'Complete Quiz' : 'Next Question'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};