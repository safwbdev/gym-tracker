import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Check, ChevronDown, ChevronUp, Timer, X, Play, Square } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useWeightUnit } from '../../hooks/use-weight-unit';
import { useWorkoutStore } from '../../store/workoutStore';
import { useExerciseStore } from '../../store/exerciseStore';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { formatDuration } from '../../lib/utils';
import { useToast } from '../../hooks/use-toast';
import type { WorkoutSet } from '../../types';

// ─── WORKOUT TIMER ───────────────────────────────────────────────────────────
function WorkoutTimer({ startedAt }: { startedAt: string }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = new Date(startedAt).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  return (
    <span className="font-mono text-sm tabular-nums text-muted-foreground">
      {formatDuration(elapsed)}
    </span>
  );
}

// ─── SET ROW ─────────────────────────────────────────────────────────────────
function SetRow({ set, onUpdate, onRemove, index }: {
  set: WorkoutSet;
  onUpdate: (updates: Partial<WorkoutSet>) => void;
  onRemove: () => void;
  index: number;
}) {
  const { weightUnit } = useWeightUnit();
  const isCompleted = !!set.completedAt;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors ${isCompleted ? 'bg-emerald-500/5 border border-emerald-500/20' : 'hover:bg-accent/30'}`}
    >
      <span className="w-6 text-center text-xs text-muted-foreground font-mono">{index + 1}</span>

      <Input
        type="number"
        placeholder="0"
        value={set.weight || ''}
        onChange={(e) => onUpdate({ weight: parseFloat(e.target.value) || 0 })}
        className="h-8 w-20 text-center text-sm px-1"
        min={0}
        step={0.5}
      />
      <span className="text-xs text-muted-foreground">{weightUnit}</span>

      <Input
        type="number"
        placeholder="0"
        value={set.reps || ''}
        onChange={(e) => onUpdate({ reps: parseInt(e.target.value) || 0 })}
        className="h-8 w-16 text-center text-sm px-1"
        min={0}
      />
      <span className="text-xs text-muted-foreground">reps</span>

      <Button
        size="icon-sm"
        variant={isCompleted ? 'default' : 'outline'}
        className={`h-8 w-8 shrink-0 ${isCompleted ? 'bg-emerald-500 hover:bg-emerald-600 border-0' : ''}`}
        onClick={() => onUpdate({ completedAt: isCompleted ? undefined : new Date().toISOString() })}
      >
        <Check className="h-3.5 w-3.5" />
      </Button>

      <Button size="icon-sm" variant="ghost" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive" onClick={onRemove}>
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </motion.div>
  );
}

// ─── EXERCISE PICKER DIALOG ──────────────────────────────────────────────────
function ExercisePicker({ open, onClose, onSelect }: {
  open: boolean; onClose: () => void; onSelect: (id: string) => void;
}) {
  const { exercises, searchQuery, setSearch, getFiltered } = useExerciseStore();
  const filtered = getFiltered();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[80vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle>Add exercise</DialogTitle>
          <Input
            placeholder="Search exercises..."
            value={searchQuery}
            onChange={(e) => setSearch(e.target.value)}
            className="mt-2"
            autoFocus
          />
        </DialogHeader>
        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {filtered.slice(0, 30).map((ex) => (
            <button
              key={ex.id}
              onClick={() => { onSelect(ex.id); onClose(); setSearch(''); }}
              className="w-full flex items-center gap-3 rounded-lg px-4 py-3 text-left hover:bg-accent transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{ex.name}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {ex.muscleGroups.slice(0, 2).join(', ')} · {ex.equipment.replace('_', ' ')}
                </p>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">No exercises found</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── EXERCISE CARD ────────────────────────────────────────────────────────────
function ExerciseCard({ sessionExercise }: { sessionExercise: ReturnType<typeof useWorkoutStore.getState>['activeSession'] extends null ? never : NonNullable<ReturnType<typeof useWorkoutStore.getState>['activeSession']>['exercises'][0] }) {
  const { addSet, updateSet, removeSet, removeExercise } = useWorkoutStore();
  const getById = useExerciseStore((s) => s.getById);
  const exercise = getById(sessionExercise.exerciseId);
  const [collapsed, setCollapsed] = useState(false);

  const completedSets = sessionExercise.sets.filter((s) => s.completedAt).length;

  return (
    <Card className="border-border/60">
      <CardHeader className="py-3 px-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div>
              <p className="font-semibold text-sm truncate">{exercise?.name ?? 'Unknown exercise'}</p>
              <p className="text-xs text-muted-foreground capitalize">{exercise?.muscleGroups.slice(0, 2).join(', ')}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Badge variant={completedSets > 0 ? 'success' : 'outline'} className="text-xs">
              {completedSets}/{sessionExercise.sets.length}
            </Badge>
            <Button size="icon-sm" variant="ghost" onClick={() => setCollapsed(!collapsed)}>
              {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </Button>
            <Button size="icon-sm" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={() => removeExercise(sessionExercise.id)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <CardContent className="pt-0 pb-3 px-4 space-y-1.5">
              {/* Column headers */}
              <div className="flex items-center gap-2 px-2 pb-1">
                <span className="w-6" />
                <span className="w-20 text-center text-xs text-muted-foreground">Weight</span>
                <span className="w-4" />
                <span className="w-16 text-center text-xs text-muted-foreground">Reps</span>
              </div>

              <AnimatePresence mode="popLayout">
                {sessionExercise.sets.map((set, i) => (
                  <SetRow
                    key={set.id}
                    set={set}
                    index={i}
                    onUpdate={(updates) => updateSet(sessionExercise.id, set.id, updates)}
                    onRemove={() => removeSet(sessionExercise.id, set.id)}
                  />
                ))}
              </AnimatePresence>

              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-muted-foreground hover:text-foreground border border-dashed border-border/60 hover:border-border mt-1"
                onClick={() => addSet(sessionExercise.id)}
              >
                <Plus className="h-3.5 w-3.5" /> Add set
              </Button>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}

// ─── MAIN WORKOUT PAGE ───────────────────────────────────────────────────────
export function WorkoutPage() {
  const { currentUser } = useAuthStore();
  const { activeSession, startSession, completeSession, cancelSession, addExercise } = useWorkoutStore();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [workoutName, setWorkoutName] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleStart = useCallback(async () => {
    if (!currentUser) return;
    const name = workoutName.trim() || `Workout ${new Date().toLocaleDateString()}`;
    await startSession(currentUser.id, name);
    toast({ title: 'Workout started!', description: 'Log your sets below. Auto-saving.' });
  }, [currentUser, workoutName, startSession, toast]);

  const handleComplete = useCallback(async () => {
    await completeSession();
    toast({ title: 'Workout complete!', description: 'Great work. Session saved.', variant: 'success' as never });
    navigate('/app/history');
  }, [completeSession, toast, navigate]);

  const handleCancel = useCallback(async () => {
    await cancelSession();
    toast({ title: 'Workout cancelled', description: 'Session discarded.' });
  }, [cancelSession, toast]);

  // No active session — show start screen
  if (!activeSession) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl gradient-pulse shadow-xl shadow-primary/30 mx-auto mb-6">
            <Play className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Start a workout</h1>
          <p className="text-muted-foreground text-sm mb-8">Your session auto-saves every change.</p>

          <div className="space-y-4">
            <Input
              placeholder="Workout name (optional)"
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStart()}
              className="text-center"
            />
            <Button variant="pulse" size="lg" className="w-full shadow-lg shadow-primary/20" onClick={handleStart}>
              <Play className="h-4 w-4" /> Start workout
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  const totalCompleted = activeSession.exercises.reduce((t, ex) => t + ex.sets.filter((s) => s.completedAt).length, 0);
  const totalSets = activeSession.exercises.reduce((t, ex) => t + ex.sets.length, 0);

  return (
    <div className="max-w-2xl mx-auto p-4 pb-24 space-y-4">
      {/* Header bar */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-10 -mx-4 px-4 py-3 bg-background/95 backdrop-blur border-b border-border/50 flex items-center justify-between"
      >
        <div>
          <h1 className="font-bold text-lg leading-tight">{activeSession.name}</h1>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Timer className="h-3 w-3" />
              <WorkoutTimer startedAt={activeSession.startedAt} />
            </span>
            <span>{totalCompleted}/{totalSets} sets</span>
            <span>{activeSession.exercises.length} exercises</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" className="text-destructive hover:text-destructive" onClick={handleCancel}>
            <Square className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="pulse" onClick={handleComplete} disabled={activeSession.exercises.length === 0}>
            <Check className="h-3.5 w-3.5" /> Finish
          </Button>
        </div>
      </motion.div>

      {/* Exercise cards */}
      <AnimatePresence mode="popLayout">
        {activeSession.exercises.map((ex) => (
          <motion.div key={ex.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
            <ExerciseCard sessionExercise={ex} />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Add exercise button */}
      <Button
        variant="outline"
        size="lg"
        className="w-full border-dashed border-border/70 hover:border-primary/40 hover:bg-primary/5 text-muted-foreground hover:text-foreground"
        onClick={() => setPickerOpen(true)}
      >
        <Plus className="h-4 w-4" /> Add exercise
      </Button>

      {activeSession.exercises.length === 0 && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          Add your first exercise to get started
        </div>
      )}

      <ExercisePicker open={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={addExercise} />
    </div>
  );
}
