import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format, subDays, isToday, isYesterday, parseISO } from 'date-fns';
import { Flame, Dumbbell, TrendingUp, Calendar, Plus, ChevronRight, Trophy, Target } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useWorkoutStore } from '../../store/workoutStore';
import { useGoalStore } from '../../store/goalStore';
import { useWeightUnit } from '../../hooks/use-weight-unit';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { DashboardSkeleton } from '../../components/PageSkeletons';
import { EmptyState } from '../../components/EmptyState';
import { formatDuration } from '../../lib/utils';

function StatCard({ label, value, sub, icon: Icon, accent = false }: {
  label: string; value: string | number; sub?: string; icon: React.ElementType; accent?: boolean;
}) {
  return (
    <Card className={accent ? 'border-primary/30 bg-primary/5' : ''}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
            {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
          </div>
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accent ? 'bg-primary/20' : 'bg-muted'}`}>
            <Icon className={`h-5 w-5 ${accent ? 'text-primary' : 'text-muted-foreground'}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { currentUser } = useAuthStore();
  const { sessions, isLoading, activeSession } = useWorkoutStore();
  const { goals } = useGoalStore();
  const { formatWeight } = useWeightUnit();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const completed = sessions.filter(s => s.status === 'completed');
    const last7  = completed.filter(s => parseISO(s.startedAt) >= subDays(new Date(), 7));
    const last30 = completed.filter(s => parseISO(s.startedAt) >= subDays(new Date(), 30));
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const day = subDays(new Date(), i);
      const hit = completed.some(s => parseISO(s.startedAt).toDateString() === day.toDateString());
      if (hit) streak++;
      else if (i > 0) break;
    }
    return {
      streak,
      weeklyCount: last7.length,
      totalVolume: last30.reduce((t, s) => t + s.totalVolume, 0),
      allTime: completed.length,
      recentSessions: completed.slice(0, 5),
    };
  }, [sessions]);

  const activeGoals = goals.filter(g => !g.isCompleted).slice(0, 3);
  const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  };

  if (isLoading) return <DashboardSkeleton />;

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
        className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{greeting()}, {currentUser?.name?.split(' ')[0]}</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{format(new Date(), 'EEEE, MMMM d')}</p>
        </div>
        <Button variant="pulse" size="sm" className="shrink-0" asChild>
          <Link to="/app/workout"><Plus className="h-4 w-4" />New workout</Link>
        </Button>
      </motion.div>

      {/* Active session banner */}
      {activeSession && (
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }}>
          <Card className="border-primary/40 bg-primary/5 cursor-pointer hover:bg-primary/10 transition-colors"
            onClick={() => navigate('/app/workout')}>
            <CardContent className="py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <div className="h-3 w-3 rounded-full bg-primary" />
                  <div className="absolute inset-0 h-3 w-3 rounded-full bg-primary animate-ping opacity-60" />
                </div>
                <div>
                  <p className="font-semibold text-sm">Active: {activeSession.name}</p>
                  <p className="text-xs text-muted-foreground">{activeSession.exercises.length} exercises · tap to resume</p>
                </div>
              </div>
              <Button size="sm" variant="pulse" asChild>
                <Link to="/app/workout">Resume</Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Current streak',   value: `${stats.streak}d`,                                   sub: stats.streak > 0 ? 'Keep it up!' : 'Start today!', icon: Flame,     accent: stats.streak > 0 },
          { label: 'This week',        value: stats.weeklyCount,                                     sub: 'workouts',   icon: Calendar,   accent: false },
          { label: 'Monthly volume',   value: formatWeight(Math.round(stats.totalVolume)),            sub: 'last 30 days', icon: TrendingUp, accent: false },
          { label: 'All-time workouts',value: stats.allTime,                                         sub: 'completed',  icon: Dumbbell,   accent: false },
        ].map((p, i) => (
          <motion.div key={p.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, duration: 0.3 }}>
            <StatCard {...p} />
          </motion.div>
        ))}
      </div>

      {/* Empty hero for new users */}
      {stats.allTime === 0 && !activeSession ? (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card className="border-dashed border-2 border-border/60">
            <CardContent className="py-14">
              <EmptyState icon={Trophy} title="Start your first workout"
                description="Log sets, track volume, and build your personal record history — all saved privately on this device."
                action={{ label: 'Start workout', onClick: () => navigate('/app/workout') }} size="lg" />
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent workouts */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28, duration: 0.3 }}>
            <Card className="h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base">Recent workouts</CardTitle>
                <Button variant="ghost" size="sm" asChild className="text-xs gap-1">
                  <Link to="/app/history">View all<ChevronRight className="h-3 w-3" /></Link>
                </Button>
              </CardHeader>
              <CardContent>
                {stats.recentSessions.length === 0 ? (
                  <EmptyState icon={Dumbbell} title="No workouts yet"
                    action={{ label: 'Start first workout', onClick: () => navigate('/app/workout'), variant: 'pulse' }} size="sm" />
                ) : (
                  <div className="space-y-2">
                    {stats.recentSessions.map((s, i) => {
                      const d = parseISO(s.startedAt);
                      const label = isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : format(d, 'MMM d');
                      return (
                        <motion.div key={s.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                          className="flex items-center justify-between rounded-lg border border-border/50 px-3 py-2.5 hover:bg-accent/40 transition-colors">
                          <div>
                            <p className="text-sm font-medium leading-tight">{s.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {label} · {s.totalSets} sets · {formatDuration(s.durationSeconds)}
                            </p>
                          </div>
                          <Badge variant="outline" className="text-xs shrink-0 ml-2">
                            {formatWeight(Math.round(s.totalVolume))}
                          </Badge>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Goals */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.3 }}>
            <Card className="h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base">Active goals</CardTitle>
                <Button variant="ghost" size="sm" asChild className="text-xs gap-1">
                  <Link to="/app/goals">View all<ChevronRight className="h-3 w-3" /></Link>
                </Button>
              </CardHeader>
              <CardContent>
                {activeGoals.length === 0 ? (
                  <EmptyState icon={Target} title="No active goals" description="Set targets to stay motivated."
                    action={{ label: 'Set a goal', onClick: () => navigate('/app/goals'), variant: 'outline' }} size="sm" />
                ) : (
                  <div className="space-y-4">
                    {activeGoals.map((g, i) => {
                      const pct = Math.min(100, Math.round((g.currentValue / g.targetValue) * 100));
                      return (
                        <motion.div key={g.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }} className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium truncate">{g.title}</p>
                            <span className="text-xs text-muted-foreground ml-2 shrink-0">{pct}%</span>
                          </div>
                          <Progress value={pct} className="h-1.5" />
                          <p className="text-xs text-muted-foreground">
                            {g.currentValue} / {g.targetValue} {g.unit}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
}
