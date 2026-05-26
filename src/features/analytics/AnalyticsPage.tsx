import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, BarChart2, Calendar, Dumbbell } from 'lucide-react';
import { useWorkoutStore } from '../../store/workoutStore';
import { useExerciseStore } from '../../store/exerciseStore';
import { useWeightUnit } from '../../hooks/use-weight-unit';
import { useWorkoutStats } from '../../hooks/use-workout-stats';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { AnalyticsSkeleton } from '../../components/PageSkeletons';
import { EmptyState } from '../../components/EmptyState';

const CHART_STYLE = {
  contentStyle: {
    background: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '8px',
    fontSize: 12,
    boxShadow: '0 4px 12px rgba(0,0,0,.2)',
  },
  labelStyle: { color: 'hsl(var(--foreground))', fontWeight: 500 },
};

export function AnalyticsPage() {
  const sessions = useWorkoutStore((s) => s.sessions);
  const isLoading = useWorkoutStore((s) => s.isLoading);
  const getById = useExerciseStore((s) => s.getById);
  const { weightUnit, formatWeight, toDisplayUnit } = useWeightUnit();

  const {
    completed,
    weeklyVolumeChart,
    dailyFreqChart,
    topExerciseIds,
    avgDurationMinutes,
    uniqueExerciseCount,
    totalVolume,
  } = useWorkoutStats(sessions);

  const topExercises = topExerciseIds.map(({ id, count }) => ({
    name: getById(id)?.name ?? 'Unknown',
    count,
  }));

  if (isLoading) return <AnalyticsSkeleton />;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-5">
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-sm text-muted-foreground">{completed.length} completed workouts</p>
      </motion.div>

      {completed.length === 0 ? (
        <EmptyState
          icon={BarChart2}
          title="No data yet"
          description="Complete workouts to see volume, frequency, and strength trends."
          size="lg"
        />
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            {[
              { label: 'Total workouts', value: completed.length, icon: Dumbbell },
              { label: 'Total volume', value: formatWeight(Math.round(totalVolume)), icon: TrendingUp },
              { label: 'Avg duration', value: `${avgDurationMinutes}m`, icon: Calendar },
              { label: 'Exercises used', value: uniqueExerciseCount, icon: BarChart2 },
            ].map(({ label, value, icon: Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <Card>
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="h-4 w-4 text-primary" />
                      <span className="text-xs text-muted-foreground">{label}</span>
                    </div>
                    <p className="text-xl font-bold tabular-nums">{value}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Tabs defaultValue="volume">
              <TabsList>
                <TabsTrigger value="volume">Volume</TabsTrigger>
                <TabsTrigger value="frequency">Frequency</TabsTrigger>
                <TabsTrigger value="exercises">Exercises</TabsTrigger>
              </TabsList>

              <TabsContent value="volume" className="mt-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Weekly Volume ({weightUnit === 'lbs' ? 'klbs' : 'tonnes'})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={weeklyVolumeChart} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip {...CHART_STYLE} formatter={(v) => [`${v}${weightUnit === 'lbs' ? 'k lbs' : 't'}`, 'Volume']} />
                        <Bar dataKey="volume" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="frequency" className="mt-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Daily Workouts — last 30 days</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={240}>
                      <LineChart data={dailyFreqChart} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} interval={6} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip {...CHART_STYLE} />
                        <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="exercises" className="mt-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Most Used Exercises</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {topExercises.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">No data yet</p>
                    ) : (
                      <div className="space-y-3">
                        {topExercises.map(({ name, count }, i) => (
                          <motion.div
                            key={name}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="space-y-1"
                          >
                            <div className="flex justify-between text-sm">
                              <span className="font-medium truncate">{name}</span>
                              <span className="text-muted-foreground ml-2 shrink-0 tabular-nums">{count}×</span>
                            </div>
                            <div className="h-2 rounded-full bg-muted overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(count / topExercises[0].count) * 100}%` }}
                                transition={{ delay: i * 0.07 + 0.15, duration: 0.5, ease: 'easeOut' }}
                                className="h-full rounded-full bg-primary"
                              />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </>
      )}
    </div>
  );
}
