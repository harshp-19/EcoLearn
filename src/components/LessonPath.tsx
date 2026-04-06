import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Lock, CheckCircle, Play } from 'lucide-react';
import { LESSONS, isLessonUnlocked, getLessonProgressPercent, isLessonCompleted, type LessonDef } from '@/lib/lessonStore';

interface LessonPathProps {
  studentName: string;
  activeLessonId: string | null;
  onSelectLesson: (lesson: LessonDef) => void;
}

export const LessonPath = ({ studentName, activeLessonId, onSelectLesson }: LessonPathProps) => {
  return (
    <div className="space-y-2.5">
      {LESSONS.map((lesson, index) => {
        const unlocked = isLessonUnlocked(studentName, index);
        const completed = isLessonCompleted(studentName, lesson.id);
        const progress = getLessonProgressPercent(studentName, lesson.id);
        const isActive = activeLessonId === lesson.id;

        return (
          <button
            key={lesson.id}
            onClick={() => unlocked && onSelectLesson(lesson)}
            disabled={!unlocked}
            className={`w-full text-left rounded-xl transition-all duration-300 ease-in-out ${
              !unlocked
                ? 'opacity-70 cursor-not-allowed'
                : isActive
                  ? 'scale-[1.02]'
                  : 'hover:scale-[1.01] active:scale-[0.995]'
            }`}
          >
            <Card className={`border-2 transition-all duration-300 ${
              isActive
                ? 'border-primary shadow-[0_0_12px_hsl(142_71%_45%/0.25)] ring-1 ring-primary/15'
                : completed
                  ? 'border-primary/20 bg-primary/[0.03] opacity-80'
                  : unlocked
                    ? 'border-border hover:border-primary/30 hover:shadow-md'
                    : 'border-muted/40 bg-muted/5'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  {/* Status icon */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${
                    completed
                      ? 'bg-primary/10'
                      : unlocked
                        ? `bg-gradient-to-br ${lesson.color} text-white shadow-sm`
                        : 'bg-muted/30'
                  }`}>
                    {completed ? (
                      <CheckCircle className="w-5 h-5 text-primary" />
                    ) : unlocked ? (
                      <span>{lesson.emoji}</span>
                    ) : (
                      <Lock className="w-4 h-4 text-muted-foreground/70" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className={`font-semibold text-sm truncate ${
                        completed
                          ? 'text-muted-foreground'
                          : !unlocked
                            ? 'text-muted-foreground/80'
                            : 'text-foreground'
                      }`}>
                        {lesson.emoji} {lesson.title}
                      </h4>
                      {completed && (
                        <CheckCircle className="w-4 h-4 text-primary ml-2 flex-shrink-0" />
                      )}
                      {unlocked && !completed && isActive && (
                        <Play className="w-3.5 h-3.5 text-primary ml-2 flex-shrink-0" />
                      )}
                    </div>
                    {unlocked && (
                      <div className="mt-1.5">
                        <Progress value={progress} className="h-1.5" />
                        <p className="text-[10px] text-muted-foreground mt-0.5">{progress}% complete</p>
                      </div>
                    )}
                    {!unlocked && (
                      <p className="text-[10px] text-muted-foreground/70 mt-0.5 flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" /> Complete previous lesson to unlock
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </button>
        );
      })}
    </div>
  );
};
