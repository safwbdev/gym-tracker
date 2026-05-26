import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { Activity, Clock, Dumbbell, TrendingUp } from 'lucide-react';
import { useWorkoutStore } from '../../store/workoutStore';
import { useExerciseStore } from '../../store/exerciseStore';
import { useWeightUnit } from '../../hooks/use-weight-unit';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { HistorySkeleton } from '../../components/PageSkeletons';
import { EmptyState } from '../../components/EmptyState';
import { formatDuration } from '../../lib/utils';

export function HistoryPage() {
  const { sessions, isLoading } = useWorkoutStore();
  const getById  = useExerciseStore((s) => s.getById);
  const { formatWeight } = useWeightUnit();
  const navigate = useNavigate();

  const completed = useMemo(
    () => sessions.filter(s => s.status === 'completed').sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
    [sessions]
  );

  if (isLoading) return <HistorySkeleton />;

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">History</h1>
        <p className="text-sm text-muted-foreground">{completed.length} completed workouts</p>
      </motion.div>

      {completed.length === 0 ? (
        <EmptyState icon={Activity} title="No workouts yet"
          description="Completed sessions will appear here. Start tracking to build your history."
          action={{ label: 'Start a workout', onClick: () => navigate('/app/workout') }} size="lg" />
      ) : (
        <div className="space-y-3">
          {completed.map((session, i) => (
            <motion.div key={session.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.25 }}>
              <Card className="hover:border-border/80 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="font-semibold">{session.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {format(parseISO(session.startedAt), 'EEEE, MMMM d, yyyy')}
                      </p>
                    </div>
                    <Badge variant="success" className="shrink-0">Complete</Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center mb-3">
                    {[
                      { icon: Clock,     value: formatDuration(session.durationSeconds),            label: 'Duration' },
                      { icon: Dumbbell,  value: session.totalSets,                                  label: 'Sets'     },
                      { icon: TrendingUp,value: formatWeight(Math.round(session.totalVolume)),      label: 'Volume'   },
                    ].map(({ icon: Icon, value, label }) => (
                      <div key={label} className="rounded-lg bg-muted/50 px-2 py-2">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground mx-auto mb-1" />
                        <p className="text-xs font-semibold">{value}</p>
                        <p className="text-[10px] text-muted-foreground">{label}</p>
                      </div>
                    ))}
                  </div>

                  {session.exercises.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {session.exercises.slice(0, 4).map((ex) => {
                        const exercise = getById(ex.exerciseId);
                        return exercise
                          ? <Badge key={ex.id} variant="secondary" className="text-xs">{exercise.name}</Badge>
                          : null;
                      })}
                      {session.exercises.length > 4 && (
                        <Badge variant="outline" className="text-xs">+{session.exercises.length - 4} more</Badge>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
