import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isToday, startOfWeek, addDays, parseISO, isSameDay,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar, Dumbbell, ClipboardList } from 'lucide-react';
import { useWorkoutStore } from '../../store/workoutStore';
import { useWeightUnit } from '../../hooks/use-weight-unit';
import { useProgramStore } from '../../store/programStore';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { cn, formatDuration } from '../../lib/utils';

export function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const { sessions } = useWorkoutStore();
  const { formatWeight } = useWeightUnit();
  const { programs, templates } = useProgramStore();

  const completed = useMemo(
    () => sessions.filter((s) => s.status === 'completed'),
    [sessions]
  );

  const activeProgram = useMemo(
    () => programs.find((p) => p.isActive) ?? null,
    [programs]
  );

  // Build calendar grid (always 6 rows × 7 columns)
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: gridStart, end: addDays(gridStart, 41) });
  }, [currentMonth]);

  const workoutsByDate = useMemo(() => {
    const map: Record<string, typeof completed> = {};
    completed.forEach((s) => {
      const key = format(parseISO(s.startedAt), 'yyyy-MM-dd');
      map[key] = [...(map[key] ?? []), s];
    });
    return map;
  }, [completed]);

  // Get scheduled template for a given day from active program
  const getScheduledTemplate = (day: Date) => {
    if (!activeProgram) return null;
    const dayOfWeek = day.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
    const programDay = activeProgram.days.find((d) => d.dayOfWeek === dayOfWeek);
    if (!programDay || programDay.isRestDay || !programDay.templateId) return null;
    return templates.find((t) => t.id === programDay.templateId) ?? null;
  };

  const selectedDayWorkouts = selectedDay
    ? (workoutsByDate[format(selectedDay, 'yyyy-MM-dd')] ?? [])
    : [];
  const selectedDayTemplate = selectedDay ? getScheduledTemplate(selectedDay) : null;

  const monthWorkouts = completed.filter((s) =>
    isSameMonth(parseISO(s.startedAt), currentMonth)
  );

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Calendar</h1>
          <p className="text-sm text-muted-foreground">
            {monthWorkouts.length} workouts in {format(currentMonth, 'MMMM')}
            {activeProgram && (
              <span className="ml-2 text-primary">· {activeProgram.name} active</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium w-28 text-center">{format(currentMonth, 'MMMM yyyy')}</span>
          <Button variant="ghost" size="icon-sm" onClick={() => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Legend */}
      {activeProgram && (
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Completed workout
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary/60" />
            Scheduled ({activeProgram.name})
          </div>
        </div>
      )}

      {/* Calendar grid */}
      <Card>
        <CardContent className="p-4">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="text-center text-xs text-muted-foreground font-medium py-1">{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => {
              const key = format(day, 'yyyy-MM-dd');
              const dayWorkouts = workoutsByDate[key] ?? [];
              const hasCompleted = dayWorkouts.length > 0;
              const scheduledTemplate = getScheduledTemplate(day);
              const hasScheduled = !!scheduledTemplate && !hasCompleted;
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isSelected = selectedDay ? isSameDay(day, selectedDay) : false;
              const isT = isToday(day);

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDay(isSelected ? null : day)}
                  className={cn(
                    'relative flex flex-col items-center rounded-lg py-1.5 px-1 transition-colors text-sm min-h-[48px]',
                    !isCurrentMonth && 'opacity-30',
                    isT && !isSelected && 'ring-1 ring-primary/50',
                    isSelected && 'bg-primary/20 ring-1 ring-primary',
                    hasCompleted && !isSelected && 'bg-emerald-500/10 hover:bg-emerald-500/15',
                    hasScheduled && !isSelected && 'bg-primary/8 hover:bg-primary/12',
                    !hasCompleted && !hasScheduled && !isSelected && 'hover:bg-accent',
                  )}
                >
                  <span className={cn(
                    'text-xs font-medium leading-none mb-1',
                    isT && 'text-primary font-bold',
                    isSelected && 'text-primary',
                  )}>
                    {format(day, 'd')}
                  </span>
                  {hasCompleted && (
                    <span className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      isSelected ? 'bg-primary' : 'bg-emerald-500'
                    )} />
                  )}
                  {hasScheduled && (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary/50" />
                  )}
                  {dayWorkouts.length > 1 && (
                    <span className="text-[9px] text-emerald-500 font-bold leading-none mt-0.5">{dayWorkouts.length}</span>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected day detail */}
      {selectedDay && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                {format(selectedDay, 'EEEE, MMMM d')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Scheduled template */}
              {selectedDayTemplate && (
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <ClipboardList className="h-4 w-4 text-primary shrink-0" />
                    <p className="text-sm font-medium text-primary">Scheduled: {selectedDayTemplate.name}</p>
                  </div>
                  <p className="text-xs text-muted-foreground pl-6">
                    {selectedDayTemplate.exercises.length} exercises from {activeProgram?.name}
                  </p>
                </div>
              )}

              {/* Completed workouts */}
              {selectedDayWorkouts.length === 0 && !selectedDayTemplate ? (
                <div className="flex flex-col items-center py-6 text-center">
                  <Dumbbell className="h-8 w-8 text-muted-foreground/30 mb-2" />
                  <p className="text-sm text-muted-foreground">No workouts on this day</p>
                </div>
              ) : (
                selectedDayWorkouts.map((s) => (
                  <div key={s.id} className="rounded-lg border border-border/50 p-3">
                    <div className="flex items-start justify-between mb-1.5">
                      <p className="font-medium text-sm">{s.name}</p>
                      <Badge variant="success" className="text-xs shrink-0 ml-2">Done</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {s.exercises.length} exercises · {s.totalSets} sets · {formatDuration(s.durationSeconds)}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Month summary */}
      {monthWorkouts.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              {format(currentMonth, 'MMMM')} Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-2xl font-bold">{monthWorkouts.length}</p>
                <p className="text-xs text-muted-foreground">Workouts</p>
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {formatWeight(Math.round(monthWorkouts.reduce((t, s) => t + s.totalVolume, 0)))}
                </p>
                <p className="text-xs text-muted-foreground">volume</p>
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {Math.round(monthWorkouts.reduce((t, s) => t + s.durationSeconds, 0) / 3600)}h
                </p>
                <p className="text-xs text-muted-foreground">Total time</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
