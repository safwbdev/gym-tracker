import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Copy, Trash2, ChevronRight, Dumbbell, Edit, X, Check, GripVertical, ClipboardList } from 'lucide-react';
import { useProgramStore } from '../../store/programStore';
import { useExerciseStore } from '../../store/exerciseStore';
import { useAuthStore } from '../../store/authStore';
import { useWorkoutStore } from '../../store/workoutStore';
import { useToast } from '../../hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Separator } from '../../components/ui/separator';
import { ProgramsSkeleton } from '../../components/PageSkeletons';
import { EmptyState } from '../../components/EmptyState';
import type { WorkoutTemplate, TemplateExercise } from '../../types';
import { cn } from '../../lib/utils';

function ExercisePicker({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (id: string) => void }) {
  const { searchQuery, setSearch, getFiltered } = useExerciseStore();
  const filtered = getFiltered();
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[75vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-3">
          <DialogTitle>Add exercise to template</DialogTitle>
          <Input placeholder="Search…" value={searchQuery} onChange={e => setSearch(e.target.value)} className="mt-2" autoFocus />
        </DialogHeader>
        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {filtered.slice(0, 40).map(ex => (
            <button key={ex.id} onClick={() => { onSelect(ex.id); onClose(); setSearch(''); }}
              className="w-full flex items-center gap-3 rounded-lg px-4 py-3 text-left hover:bg-accent transition-colors">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{ex.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{ex.muscleGroups.slice(0, 2).join(', ')} · {ex.equipment.replace('_', ' ')}</p>
              </div>
            </button>
          ))}
          {filtered.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No exercises found</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TemplateExerciseRow({ exercise, onUpdate, onRemove, index }: {
  exercise: TemplateExercise; onUpdate: (u: Partial<TemplateExercise>) => void; onRemove: () => void; index: number;
}) {
  const ex = useExerciseStore(s => s.getById)(exercise.exerciseId);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-card px-3 py-2.5 group hover:border-border transition-colors">
      <GripVertical className="h-4 w-4 text-muted-foreground/30 shrink-0" />
      <span className="w-5 text-xs text-muted-foreground text-center shrink-0 tabular-nums">{index + 1}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{ex?.name ?? 'Unknown'}</p>
        <p className="text-xs text-muted-foreground capitalize">{ex?.muscleGroups[0]}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <Input type="number" value={exercise.targetSets} onChange={e => onUpdate({ targetSets: parseInt(e.target.value) || 1 })}
          className="h-7 w-12 text-center text-xs px-1" min={1} />
        <span className="text-xs text-muted-foreground">×</span>
        <Input type="number" value={exercise.targetReps} onChange={e => onUpdate({ targetReps: parseInt(e.target.value) || 1 })}
          className="h-7 w-12 text-center text-xs px-1" min={1} />
        <Button size="icon-sm" variant="ghost"
          className="h-7 w-7 text-muted-foreground/30 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={onRemove}><X className="h-3.5 w-3.5" /></Button>
      </div>
    </div>
  );
}

function TemplateEditorDialog({ template, onClose }: { template: WorkoutTemplate; onClose: () => void }) {
  const { updateTemplate, addExerciseToTemplate, removeExerciseFromTemplate, updateTemplateExercise, templates } = useProgramStore();
  const [name, setName] = useState(template.name);
  const [pickerOpen, setPickerOpen] = useState(false);
  const { toast } = useToast();
  const live = templates.find(t => t.id === template.id) ?? template;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[88vh] flex flex-col">
        <DialogHeader><DialogTitle>Edit Template</DialogTitle></DialogHeader>
        <div className="space-y-4 flex-1 overflow-y-auto pr-1">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)}
              onBlur={() => name.trim().length >= 2 && updateTemplate(template.id, { name: name.trim() })}
              onKeyDown={e => e.key === 'Enter' && name.trim().length >= 2 && updateTemplate(template.id, { name: name.trim() })} />
          </div>
          <Separator />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Exercises ({live.exercises.length})</Label>
              <p className="text-xs text-muted-foreground">Sets × Reps</p>
            </div>
            <AnimatePresence mode="popLayout">
              {live.exercises.map((ex, i) => (
                <motion.div key={ex.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
                  <TemplateExerciseRow exercise={ex} index={i}
                    onUpdate={u => updateTemplateExercise(template.id, ex.id, u)}
                    onRemove={() => removeExerciseFromTemplate(template.id, ex.id)} />
                </motion.div>
              ))}
            </AnimatePresence>
            {live.exercises.length === 0 && (
              <div className="flex flex-col items-center py-8 border-2 border-dashed border-border/40 rounded-lg">
                <Dumbbell className="h-8 w-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No exercises yet — add some below</p>
              </div>
            )}
            <Button variant="outline" size="sm" className="w-full border-dashed" onClick={() => setPickerOpen(true)}>
              <Plus className="h-4 w-4" />Add exercise
            </Button>
          </div>
        </div>
        <DialogFooter className="pt-2">
          <Button variant="pulse" onClick={onClose}><Check className="h-4 w-4" />Done</Button>
        </DialogFooter>
        <ExercisePicker open={pickerOpen} onClose={() => setPickerOpen(false)}
          onSelect={id => { addExerciseToTemplate(template.id, { exerciseId: id, order: live.exercises.length, targetSets: 3, targetReps: 10, restSeconds: 90 }); toast({ title: 'Exercise added' }); }} />
      </DialogContent>
    </Dialog>
  );
}

function TemplateCard({ template, onEdit, onDuplicate, onDelete }: {
  template: WorkoutTemplate; onEdit: () => void; onDuplicate: () => void; onDelete: () => void;
}) {
  const getById = useExerciseStore(s => s.getById);
  const muscles = [...new Set(template.exercises.flatMap(e => getById(e.exerciseId)?.muscleGroups ?? []))].slice(0, 4);
  return (
    <Card className="hover:border-border/80 transition-colors group flex flex-col">
      <CardHeader className="pb-2 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-sm font-semibold leading-snug">{template.name}</CardTitle>
            <CardDescription className="text-xs mt-0.5">{template.exercises.length} exercises</CardDescription>
          </div>
          <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="icon-sm" variant="ghost" className="h-7 w-7" onClick={onEdit}><Edit className="h-3.5 w-3.5" /></Button>
            <Button size="icon-sm" variant="ghost" className="h-7 w-7" onClick={onDuplicate}><Copy className="h-3.5 w-3.5" /></Button>
            <Button size="icon-sm" variant="ghost" className="h-7 w-7 hover:text-destructive" onClick={onDelete}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-4 flex flex-col flex-1">
        {muscles.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {muscles.map(m => <Badge key={m} variant="secondary" className="text-[10px] px-1.5 py-0 capitalize">{m}</Badge>)}
          </div>
        )}
        <div className="space-y-1 mb-3 flex-1">
          {template.exercises.slice(0, 3).map(ex => {
            const exercise = getById(ex.exerciseId);
            return exercise ? (
              <div key={ex.id} className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="truncate">{exercise.name}</span>
                <span className="shrink-0 ml-2 tabular-nums">{ex.targetSets}×{ex.targetReps}</span>
              </div>
            ) : null;
          })}
          {template.exercises.length > 3 && <p className="text-xs text-muted-foreground">+{template.exercises.length - 3} more</p>}
        </div>
        <Button size="sm" variant="outline" className="w-full" onClick={onEdit} disabled={template.exercises.length === 0}>
          <Edit className="h-3.5 w-3.5" />Edit template
        </Button>
      </CardContent>
    </Card>
  );
}

function ProgramsTab() {
  const { programs, activateProgram, deleteProgram, templates } = useProgramStore();
  const { toast } = useToast();
  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (programs.length === 0) return <EmptyState icon={ClipboardList} title="No programs" description="Programs are created automatically from your templates." size="md" />;
  return (
    <div className="space-y-4">
      {programs.map((program, i) => (
        <motion.div key={program.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
          <Card className={cn(program.isActive && 'border-primary/40 bg-primary/5')}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <CardTitle className="text-base">{program.name}</CardTitle>
                    {program.isActive && <Badge variant="pulse" className="text-xs">Active</Badge>}
                  </div>
                  {program.description && <CardDescription className="text-xs mt-1">{program.description}</CardDescription>}
                  <p className="text-xs text-muted-foreground mt-1">{program.durationWeeks} weeks · {program.days.filter(d => !d.isRestDay).length} training days/week</p>
                </div>
                <Button size="icon-sm" variant="ghost" className="h-7 w-7 hover:text-destructive shrink-0"
                  onClick={() => { deleteProgram(program.id); toast({ title: 'Program deleted' }); }}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pb-4 space-y-4">
              <div className="grid grid-cols-7 gap-1">
                {program.days.sort((a, b) => [1,2,3,4,5,6,0].indexOf(a.dayOfWeek) - [1,2,3,4,5,6,0].indexOf(b.dayOfWeek)).map(day => {
                  const tmpl = templates.find(t => t.id === day.templateId);
                  return (
                    <div key={day.id} className={cn('flex flex-col items-center rounded-lg py-2 px-1 text-center', day.isRestDay ? 'bg-muted/30' : 'bg-primary/10 border border-primary/20')}>
                      <span className="text-[10px] font-medium text-muted-foreground mb-1">{DAY_LABELS[day.dayOfWeek]}</span>
                      <span className={cn('text-[9px] leading-tight', day.isRestDay ? 'text-muted-foreground/60' : 'text-primary font-medium')}>
                        {day.isRestDay ? 'Rest' : (tmpl ? tmpl.name.split(' ')[0] : day.name)}
                      </span>
                    </div>
                  );
                })}
              </div>
              <Button size="sm" variant={program.isActive ? 'outline' : 'pulse'} className="w-full"
                disabled={program.isActive}
                onClick={() => { activateProgram(program.id); toast({ title: `${program.name} activated!`, description: 'Schedule is live on your calendar.' }); }}>
                {program.isActive ? <><Check className="h-4 w-4" />Currently active</> : 'Activate program'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

export function ProgramsPage() {
  const { templates, createTemplate, deleteTemplate, duplicateTemplate } = useProgramStore();
  const { currentUser } = useAuthStore();
  const { toast } = useToast();
  const [editingTemplate, setEditingTemplate] = useState<WorkoutTemplate | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = () => {
    if (!currentUser || newName.trim().length < 2) return;
    const t = createTemplate({ userId: currentUser.id, name: newName.trim(), exercises: [], tags: [] });
    setNewName(''); setCreateOpen(false);
    setEditingTemplate(t);
    toast({ title: 'Template created!', description: 'Add exercises to build your routine.' });
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Programs</h1>
          <p className="text-sm text-muted-foreground">{templates.length} templates</p>
        </div>
        <Button variant="pulse" size="sm" onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4" />New template</Button>
      </motion.div>

      <Tabs defaultValue="templates">
        <TabsList>
          <TabsTrigger value="templates">Templates ({templates.length})</TabsTrigger>
          <TabsTrigger value="programs">Programs</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="mt-4">
          {templates.length === 0 ? (
            <EmptyState icon={Dumbbell} title="No templates yet" description="Create reusable workout routines." action={{ label: 'Create template', onClick: () => setCreateOpen(true) }} size="lg" />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {templates.map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }}>
                  <TemplateCard template={t}
                    onEdit={() => setEditingTemplate(t)}
                    onDuplicate={() => { duplicateTemplate(t.id); toast({ title: 'Template duplicated!' }); }}
                    onDelete={() => { deleteTemplate(t.id); toast({ title: 'Template deleted' }); }} />
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="programs" className="mt-4"><ProgramsTab /></TabsContent>
      </Tabs>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>New template</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Label>Template name</Label>
            <Input placeholder="e.g. Push Day, Pull A…" value={newName} onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()} autoFocus />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="pulse" onClick={handleCreate} disabled={newName.trim().length < 2}>
              Create & edit<ChevronRight className="h-4 w-4" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {editingTemplate && <TemplateEditorDialog template={editingTemplate} onClose={() => setEditingTemplate(null)} />}
    </div>
  );
}
