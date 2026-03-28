import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, XCircle, Droplets } from 'lucide-react';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (correct: boolean) => void;
}

const quizQuestions = [
  {
    question: 'Why is water conservation important?',
    options: [
      { id: 'A', text: 'Water is unlimited and never runs out', correct: false },
      { id: 'B', text: 'Fresh water is a limited resource essential for life', correct: true },
      { id: 'C', text: 'It only matters in deserts', correct: false },
      { id: 'D', text: 'Conservation wastes more water', correct: false },
    ],
  },
  {
    question: 'Which is a good way to save water?',
    options: [
      { id: 'A', text: 'Leave the tap running while brushing teeth', correct: false },
      { id: 'B', text: 'Take 30-minute showers daily', correct: false },
      { id: 'C', text: 'Fix leaking taps and use a bucket for bathing', correct: true },
      { id: 'D', text: 'Water the garden at noon when it\'s hottest', correct: false },
    ],
  },
  {
    question: 'What is rainwater harvesting?',
    options: [
      { id: 'A', text: 'Dumping rainwater into drains', correct: false },
      { id: 'B', text: 'Collecting and storing rainwater for later use', correct: true },
      { id: 'C', text: 'Selling rainwater commercially', correct: false },
      { id: 'D', text: 'Preventing rain from falling', correct: false },
    ],
  },
];

export const QuizModal = ({ isOpen, onClose, onComplete }: QuizModalProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = quizQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
  const isLastQuestion = currentQuestionIndex === quizQuestions.length - 1;

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswered(false);
    setLastAnswerCorrect(false);
    setScore(0);
  };

  useEffect(() => {
    if (isOpen) resetQuiz();
  }, [isOpen]);

  const handleAnswerSelect = (optionId: string) => {
    if (answered) return;
    const isCorrectAnswer = currentQuestion.options.find((o) => o.id === optionId)?.correct ?? false;
    setSelectedAnswer(optionId);
    setLastAnswerCorrect(isCorrectAnswer);
    setAnswered(true);
    if (isCorrectAnswer) setScore((prev) => prev + 1);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      onComplete(score >= Math.ceil(quizQuestions.length / 2));
      resetQuiz();
      return;
    }
    setCurrentQuestionIndex((prev) => prev + 1);
    setSelectedAnswer(null);
    setAnswered(false);
    setLastAnswerCorrect(false);
  };

  const handleClose = () => { resetQuiz(); onClose(); };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto bg-background sm:max-h-[85vh]" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl font-bold">
            <Droplets className="mr-3 h-7 w-7 text-primary" />
            Water Conservation Quiz 💧
          </DialogTitle>
          <DialogDescription className="mt-2 text-center text-muted-foreground sm:text-left">
            Test your water-saving knowledge! Complete all {quizQuestions.length} questions.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center space-x-3 rounded-xl bg-muted/30 p-4">
            <span className="text-sm font-bold text-primary">
              Question {currentQuestionIndex + 1} of {quizQuestions.length}
            </span>
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
              <div className="h-3 rounded-full bg-primary transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs font-medium text-muted-foreground">{Math.round(progress)}%</span>
          </div>

          <Card className="border-primary/20">
            <CardContent className="p-6">
              <h3 className="mb-6 text-center text-xl font-bold text-foreground">{currentQuestion.question}</h3>
              <div className="grid grid-cols-1 gap-3">
                {currentQuestion.options.map((option) => (
                  <button
                    key={`${currentQuestionIndex}-${option.id}`}
                    type="button"
                    onClick={() => handleAnswerSelect(option.id)}
                    disabled={answered}
                    className={`rounded-xl border-2 p-4 text-left transition-colors duration-200 ${
                      answered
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
                      <span><strong>{option.id}.</strong> {option.text}</span>
                      {answered && (
                        <div>
                          {option.correct ? <CheckCircle className="h-5 w-5 text-primary" /> :
                            selectedAnswer === option.id ? <XCircle className="h-5 w-5 text-destructive" /> : null}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {answered && (
                <div className={`mt-6 rounded-xl border p-6 text-center ${
                  lastAnswerCorrect ? 'border-primary/30 bg-primary/10 text-foreground' : 'border-destructive/30 bg-destructive/10 text-foreground'
                }`}>
                  <div className="mb-3 flex items-center justify-center">
                    {lastAnswerCorrect ? (
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-8 w-8 text-primary" />
                        <span className="text-xl font-bold">Great! You are saving water 💧</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <XCircle className="h-8 w-8 text-destructive" />
                        <span className="text-xl font-bold">Learn and try again to save water better!</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="sticky bottom-0 flex justify-between gap-3 border-t border-border/60 bg-background/95 pt-4 backdrop-blur">
            <Button type="button" variant="outline" onClick={handleClose}>Close Quiz</Button>
            <Button type="button" onClick={handleNext} disabled={!answered} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              {isLastQuestion ? 'Complete Quiz' : 'Next Question'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
