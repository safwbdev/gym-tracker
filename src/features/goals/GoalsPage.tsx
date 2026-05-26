import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Target, Trophy, Trash2, Edit2, CheckCircle2 } from 'lucide-react';
import { useGoalStore } from '../../store/goalStore';
import { useAuthStore } from '../../store/authStore';
import { useWeightUnit } from '../../hooks/use-weight-unit';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Progress } from '../../components/ui/progress';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { GoalsSkeleton } from '../../components/PageSkeletons';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../hooks/use-toast';
import type { GoalType } from '../../types';

const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  weight_loss: 'Weight Loss', weight_gain: 'Weight Gain',
  strength: 'Strength', consistency: 'Consistency', custom: 'Custom',
};

export function GoalsPage() {
  const { currentUser } = useAuthStore();
  const { weightUnit } = useWeightUnit();
  const { goals, createGoal, updateProgress, deleteGoal } = useGoalStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const { toast } = useToast();

  const [form, setForm] = useState({
    title: '', type: 'custom' as GoalType,
    targetValue: '', currentValue: '0', unit: '',
    deadline: '', description: '',
  });

  const handleCreate = () => {
    if (!currentUser || form.title.trim().length < 2 || !form.unit.trim()) return;
    createGoal({
      userId: currentUser.id,
      title: form.title.trim(),
      type: form.type,
      targetValue: parseFloat(form.targetValue) || 0,
      currentValue: parseFloat(form.currentValue) || 0,
      unit: form.unit.trim(),
      deadline: form.deadline || undefined,
      description: form.description || undefined,
    });
    toast({ title: 'Goal created!', description: `"${form.title}" — let's hit it.` });
    setForm({ title: '', type: 'custom', targetValue: '', currentValue: '0', unit: '', deadline: '', description: '' });
    setCreateOpen(false);
  };

  const handleUpdateProgress = (id: string) => {
    const val = parseFloat(editValue);
    if (isNaN(val)) return;
    updateProgress(id, val);
    const goal = goals.find(g => g.id === id);
    if (goal && val >= goal.targetValue) {
      toast({ title: 'Goal achieved!', description: `You hit "${goal.title}"!` });
    }
    setEditingId(null);
    setEditValue('');
  };

  const activeGoals = goals.filter(g => !g.isCompleted);
  const completedGoals = goals.filter(g => g.isCompleted);

  if (goals.length === 0 && false) return <GoalsSkeleton />;  // skeleton shown in loading state only

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Goals</h1>
          <p className="text-sm text-muted-foreground">{activeGoals.length} active · {completedGoals.length} completed</p>
        </div>
        <Button variant="pulse" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />New goal
        </Button>
      </motion.div>

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Set your first goal"
          description="Define what you're working toward — strength targets, consistency streaks, or weight goals."
          action={{ label: 'Create a goal', onClick: () => setCreateOpen(true) }}
          size="lg"
        />
      ) : (
        <div className="space-y-5">
          {activeGoals.length > 0 && (
            <section className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Active</p>
              <AnimatePresence mode="popLayout">
                {activeGoals.map((goal, i) => {
                  const pct = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
                  return (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Card>
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                                <p className="font-semibold">{goal.title}</p>
                                <Badge variant="outline" className="text-xs">{GOAL_TYPE_LABELS[goal.type]}</Badge>
                              </div>
                              {goal.description && <p className="text-xs text-muted-foreground">{goal.description}</p>}
                            </div>
                            <div className="flex items-center gap-1 shrink-0 ml-2">
                              <Button size="icon-sm" variant="ghost" className="h-7 w-7"
                                onClick={() => { setEditingId(goal.id); setEditValue(String(goal.currentValue)); }}>
                                <Edit2 className="h-3.5 w-3.5" />
                              </Button>
                              <Button size="icon-sm" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                onClick={() => { deleteGoal(goal.id); toast({ title: 'Goal deleted' }); }}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="tabular-nums">{goal.currentValue} {goal.unit}</span>
                              <span className="text-muted-foreground tabular-nums">{goal.targetValue} {goal.unit}</span>
                            </div>
                            <Progress value={pct} className="h-2" />
                            <div className="flex items-center justify-between">
                              <p className="text-xs text-muted-foreground">{pct}% complete</p>
                              {goal.deadline && <p className="text-xs text-muted-foreground">Due {new Date(goal.deadline).toLocaleDateString()}</p>}
                            </div>
                          </div>

                          <AnimatePresence>
                            {editingId === goal.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="flex items-center gap-2 pt-3 mt-3 border-t border-border/50">
                                  <Input
                                    type="number"
                                    value={editValue}
                                    onChange={e => setEditValue(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleUpdateProgress(goal.id)}
                                    placeholder={`New value (${goal.unit})`}
                                    className="h-8 text-sm"
                                    autoFocus
                                    step="any"
                                  />
                                  <Button size="sm" variant="pulse" className="h-8 shrink-0" onClick={() => handleUpdateProgress(goal.id)}>Save</Button>
                                  <Button size="sm" variant="ghost" className="h-8 shrink-0" onClick={() => setEditingId(null)}>Cancel</Button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </section>
          )}

          {completedGoals.length > 0 && (
            <section className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Completed</p>
              {completedGoals.map(goal => (
                <Card key={goal.id} className="opacity-60">
                  <CardContent className="p-4 flex items-center gap-3">
                    <Trophy className="h-5 w-5 text-amber-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{goal.title}</p>
                      <p className="text-xs text-muted-foreground">{goal.targetValue} {goal.unit} achieved</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="success" className="shrink-0"><CheckCircle2 className="h-3 w-3 mr-1" />Done</Badge>
                      <Button size="icon-sm" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => { deleteGoal(goal.id); }}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </section>
          )}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Create a goal</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Goal title *</Label>
              <Input placeholder="e.g. Squat 140kg" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={v => setForm(f => {
                    const isWeightGoal = ['strength', 'weight_loss', 'weight_gain'].includes(v);
                    return {
                      ...f,
                      type: v as GoalType,
                      unit: f.unit === '' || ['kg', 'lbs'].includes(f.unit)
                        ? (isWeightGoal ? weightUnit : f.unit)
                        : f.unit,
                    };
                  })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(GOAL_TYPE_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Unit *</Label>
                <Input placeholder="kg, sessions, reps…" value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Starting value</Label>
                <Input type="number" step="any" value={form.currentValue} onChange={e => setForm(f => ({ ...f, currentValue: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Target value *</Label>
                <Input type="number" step="any" value={form.targetValue} onChange={e => setForm(f => ({ ...f, targetValue: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Deadline <span className="text-muted-foreground">(optional)</span></Label>
              <Input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="pulse" onClick={handleCreate}
              disabled={form.title.trim().length < 2 || !form.unit.trim() || !form.targetValue}>
              Create goal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
