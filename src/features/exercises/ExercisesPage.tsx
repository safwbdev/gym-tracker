import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Star, Dumbbell } from 'lucide-react';
import { useExerciseStore } from '../../store/exerciseStore';
import { useAuthStore } from '../../store/authStore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { ExercisesSkeleton } from '../../components/PageSkeletons';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../hooks/use-toast';
import type { MuscleGroup, Equipment } from '../../types/index';
import { cn } from '../../lib/utils';

const MUSCLE_GROUPS: { value: MuscleGroup | 'all'; label: string }[] = [
  { value: 'all', label: 'All muscles' },
  { value: 'chest', label: 'Chest' },
  { value: 'back', label: 'Back' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'biceps', label: 'Biceps' },
  { value: 'triceps', label: 'Triceps' },
  { value: 'quads', label: 'Quads' },
  { value: 'hamstrings', label: 'Hamstrings' },
  { value: 'glutes', label: 'Glutes' },
  { value: 'core', label: 'Core' },
  { value: 'calves', label: 'Calves' },
  { value: 'cardio', label: 'Cardio' },
];

const EQUIPMENT_OPTIONS: { value: Equipment | 'all'; label: string }[] = [
  { value: 'all', label: 'All equipment' },
  { value: 'barbell', label: 'Barbell' },
  { value: 'dumbbell', label: 'Dumbbell' },
  { value: 'cable', label: 'Cable' },
  { value: 'machine', label: 'Machine' },
  { value: 'bodyweight', label: 'Bodyweight' },
  { value: 'kettlebell', label: 'Kettlebell' },
];

const CATEGORY_OPTIONS = [
  { value: 'strength',    label: 'Strength' },
  { value: 'cardio',      label: 'Cardio' },
  { value: 'flexibility', label: 'Flexibility' },
  { value: 'sports',      label: 'Sports' },
];

const newExSchema = z.object({
  name:          z.string().min(2),
  equipment:     z.enum(['barbell','dumbbell','cable','machine','bodyweight','kettlebell','resistance_band','smith_machine','other']),
  category:      z.enum(['strength','cardio','flexibility','sports']),
  primaryMuscle: z.enum(['chest','back','shoulders','biceps','triceps','forearms','core','glutes','quads','hamstrings','calves','full_body','cardio','other']),
  instructions:  z.string().optional(),
});
type NewExForm = z.infer<typeof newExSchema>;

function CreateExerciseDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { createExercise } = useExerciseStore();
  const { currentUser } = useAuthStore();
  const { toast } = useToast();

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<NewExForm>({
    resolver: zodResolver(newExSchema),
    defaultValues: { equipment: 'barbell', category: 'strength', primaryMuscle: 'other' },
  });

  const onSubmit = async (data: NewExForm) => {
    await createExercise({
      name: data.name, equipment: data.equipment, category: data.category,
      muscleGroups: [data.primaryMuscle], instructions: data.instructions,
      isCustom: true, isFavorite: false, userId: currentUser?.id,
    });
    toast({ title: `${data.name} added!`, description: 'Custom exercise saved to your library.' });
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Create custom exercise</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Exercise name</Label>
            <Input placeholder="e.g. Paused Bench Press" {...register('name')} autoFocus />
            {errors.name && <p className="text-xs text-destructive">Name must be at least 2 characters</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={watch('category')} onValueChange={(v) => setValue('category', v as NewExForm['category'])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Equipment</Label>
              <Select value={watch('equipment')} onValueChange={(v) => setValue('equipment', v as NewExForm['equipment'])}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EQUIPMENT_OPTIONS.filter(e => e.value !== 'all').map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Primary muscle</Label>
            <Select value={watch('primaryMuscle')} onValueChange={(v) => setValue('primaryMuscle', v as NewExForm['primaryMuscle'])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {MUSCLE_GROUPS.filter(m => m.value !== 'all').map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Instructions <span className="text-muted-foreground text-xs font-normal">(optional)</span></Label>
            <Textarea placeholder="How to perform this exercise..." {...register('instructions')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="pulse">Create exercise</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ExercisesPage() {
  const { exercises, isLoading, searchQuery, filterMuscle, filterEquipment,
    setSearch, setFilterMuscle, setFilterEquipment, toggleFavorite, getFiltered } = useExerciseStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [showFavOnly, setShowFavOnly] = useState(false);
  const filtered = getFiltered().filter(ex => !showFavOnly || ex.isFavorite);

  if (isLoading) return <ExercisesSkeleton />;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Exercises</h1>
          <p className="text-sm text-muted-foreground">
            {exercises.length} exercises · {exercises.filter(e => e.isCustom).length} custom
          </p>
        </div>
        <Button variant="pulse" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />Create
        </Button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input placeholder="Search exercises..." value={searchQuery} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={filterMuscle} onValueChange={v => setFilterMuscle(v as MuscleGroup | 'all')}>
            <SelectTrigger className="w-40 h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {MUSCLE_GROUPS.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={filterEquipment} onValueChange={v => setFilterEquipment(v as Equipment | 'all')}>
            <SelectTrigger className="w-40 h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {EQUIPMENT_OPTIONS.map(e => <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Button
            variant={showFavOnly ? 'default' : 'outline'}
            size="sm"
            className="h-8 text-xs gap-1.5"
            onClick={() => setShowFavOnly(!showFavOnly)}
          >
            <Star className={cn('h-3 w-3', showFavOnly && 'fill-current')} />Favorites
          </Button>

          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} results</span>
        </div>
      </motion.div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Dumbbell}
          title="No exercises found"
          description="Try adjusting your search or filters."
          action={{ label: 'Clear filters', onClick: () => { setSearch(''); setFilterMuscle('all'); setFilterEquipment('all'); setShowFavOnly(false); }, variant: 'outline' }}
          secondaryAction={showFavOnly ? undefined : { label: 'Create custom', onClick: () => setCreateOpen(true) }}
        />
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {filtered.map((ex, i) => (
            <motion.div key={ex.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.025, 0.35) }}>
              <Card className="hover:border-border/80 transition-colors group">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm truncate">{ex.name}</p>
                        {ex.isCustom && <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">Custom</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground capitalize">{ex.muscleGroups.slice(0, 3).join(', ')}</p>
                      <p className="text-xs text-muted-foreground capitalize mt-0.5">{ex.equipment.replace('_', ' ')} · {ex.category}</p>
                    </div>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className={cn('h-8 w-8 shrink-0 transition-colors', ex.isFavorite ? 'text-amber-400' : 'text-muted-foreground/30 hover:text-amber-400')}
                      onClick={() => toggleFavorite(ex.id)}
                    >
                      <Star className={cn('h-4 w-4', ex.isFavorite && 'fill-current')} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <CreateExerciseDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
