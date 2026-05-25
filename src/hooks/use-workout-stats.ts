import { useMemo } from 'react';
import { parseISO, subDays, format, startOfWeek, addDays } from 'date-fns';
import type { WorkoutSession } from '../types';

/**
 * Heavy analytics computations extracted into a single memoized hook.
 * Components subscribe to only what they need — no redundant re-derives.
 */
export function useWorkoutStats(sessions: WorkoutSession[]) {
  const completed = useMemo(
    () => sessions.filter((s) => s.status === 'completed'),
    [sessions]
  );

  const streak = useMemo(() => {
    let count = 0;
    for (let i = 0; i < 90; i++) {
      const day = subDays(new Date(), i);
      const hit = completed.some(
        (s) => parseISO(s.startedAt).toDateString() === day.toDateString()
      );
      if (hit) count++;
      else if (i > 0) break;
    }
    return count;
  }, [completed]);

  const weeklyCount = useMemo(
    () => completed.filter((s) => parseISO(s.startedAt) >= subDays(new Date(), 7)).length,
    [completed]
  );

  const monthlyVolume = useMemo(
    () =>
      completed
        .filter((s) => parseISO(s.startedAt) >= subDays(new Date(), 30))
        .reduce((t, s) => t + s.totalVolume, 0),
    [completed]
  );

  const weeklyVolumeChart = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const weekStart = startOfWeek(subDays(new Date(), i * 7), { weekStartsOn: 1 });
        const weekEnd = addDays(weekStart, 6);
        const vol = completed
          .filter((s) => {
            const d = parseISO(s.startedAt);
            return d >= weekStart && d <= weekEnd;
          })
          .reduce((t, s) => t + s.totalVolume, 0);
        return { week: format(weekStart, 'MMM d'), volume: Math.round(vol / 1000) };
      }).reverse(),
    [completed]
  );

  const dailyFreqChart = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const day = subDays(new Date(), 29 - i);
        const count = completed.filter(
          (s) => parseISO(s.startedAt).toDateString() === day.toDateString()
        ).length;
        return { day: format(day, 'MMM d'), count };
      }),
    [completed]
  );

  const topExerciseIds = useMemo(() => {
    const counts: Record<string, number> = {};
    completed.forEach((s) =>
      s.exercises.forEach((ex) => {
        counts[ex.exerciseId] = (counts[ex.exerciseId] ?? 0) + 1;
      })
    );
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([id, count]) => ({ id, count }));
  }, [completed]);

  const totalDurationSeconds = useMemo(
    () => completed.reduce((t, s) => t + s.durationSeconds, 0),
    [completed]
  );

  const avgDurationMinutes = completed.length > 0
    ? Math.round(totalDurationSeconds / completed.length / 60)
    : 0;

  const uniqueExerciseCount = useMemo(
    () => new Set(completed.flatMap((s) => s.exercises.map((e) => e.exerciseId))).size,
    [completed]
  );

  return {
    completed,
    streak,
    weeklyCount,
    monthlyVolume,
    weeklyVolumeChart,
    dailyFreqChart,
    topExerciseIds,
    totalDurationSeconds,
    avgDurationMinutes,
    uniqueExerciseCount,
    totalVolume: completed.reduce((t, s) => t + s.totalVolume, 0),
  };
}
