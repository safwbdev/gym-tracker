import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../auth/useAuth';
import { useWorkoutStore } from '../../store/workoutStore';
import { useWorkoutStats } from '../../hooks/use-workout-stats';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Avatar, AvatarFallback } from '../../components/ui/avatar';
import { Badge } from '../../components/ui/badge';
import { Separator } from '../../components/ui/separator';
import { useToast } from '../../hooks/use-toast';
import { getInitials } from '../../lib/utils';

const FITNESS_GOALS = [
  'Build strength', 'Lose weight', 'Gain muscle',
  'Improve endurance', 'Stay active', 'Athletic performance',
];

const REST_TIMES = [30, 45, 60, 90, 120, 150, 180, 240, 300];

export function ProfilePage() {
  const { user, updateProfile, isDemo } = useAuth();
  const sessions = useWorkoutStore((s) => s.sessions);
  const { toast } = useToast();
  const [editingName, setEditingName] = useState(false);
  const [name, setName]               = useState(user?.name ?? '');

  const { completed, totalVolume, totalDurationSeconds } = useWorkoutStats(sessions);

  const handleSaveName = () => {
    if (name.trim().length < 2) return;
    updateProfile({ name: name.trim() });
    toast({ title: 'Name updated' });
    setEditingName(false);
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-5">
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Profile</h1>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="h-16 w-16 shrink-0">
                <AvatarFallback className="text-lg gradient-pulse text-white font-bold">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-lg">{user.name}</p>
                  {isDemo && <Badge variant="pulse" className="text-xs">Demo</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                {user.fitnessGoal && (
                  <p className="text-xs text-muted-foreground mt-1 italic">Goal: {user.fitnessGoal}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6 text-center">
              {[
                { label: 'Workouts',    value: completed.length },
                { label: 'kg lifted',  value: `${Math.round(totalVolume / 1000)}k` },
                { label: 'Hrs trained', value: Math.round(totalDurationSeconds / 3600) },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-lg bg-muted/50 py-3">
                  <p className="text-xl font-bold tabular-nums">{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                </div>
              ))}
            </div>

            <Separator className="mb-5" />

            {editingName ? (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Display name</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                    autoFocus
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="pulse" onClick={handleSaveName}>Save</Button>
                  <Button size="sm" variant="ghost" onClick={() => { setEditingName(false); setName(user.name); }}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setEditingName(true)} disabled={isDemo}>
                {isDemo ? 'Name locked (demo account)' : 'Edit name'}
              </Button>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Account info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {[
              { label: 'Email',        value: user.email },
              { label: 'Member since', value: new Date(user.createdAt).toLocaleDateString() },
              { label: 'Account type', value: isDemo ? 'Demo' : 'Local' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Your data</CardTitle>
            <CardDescription>100% private — stored only on this device</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5 text-sm text-muted-foreground">
            <p>Exercises and workouts stored in IndexedDB</p>
            <p>Goals and settings stored in localStorage</p>
            <p>Sessions persist between restarts (30-day expiry)</p>
            <p>No data is ever sent to any server</p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export function SettingsPage() {
  const { user, updateSettings, updateProfile } = useAuth();
  const { toast } = useToast();

  if (!user) return null;
  const s = user.settings;

  const save = (updates: Parameters<typeof updateSettings>[0]) => {
    updateSettings(updates);
    toast({ title: 'Settings saved' });
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-5">
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">Settings</h1>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">

            {/* Weight unit */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Weight unit</p>
                <p className="text-xs text-muted-foreground">Used throughout the app</p>
              </div>
              <div className="flex rounded-lg border border-border overflow-hidden">
                {(['kg', 'lbs'] as const).map((unit) => (
                  <Button
                    key={unit}
                    variant={s.weightUnit === unit ? 'default' : 'ghost'}
                    size="sm"
                    className="rounded-none h-8 px-4"
                    onClick={() => save({ weightUnit: unit })}
                  >
                    {unit}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Rest timer toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Rest timer</p>
                <p className="text-xs text-muted-foreground">Auto-start after completing a set</p>
              </div>
              <Button
                variant={s.restTimerEnabled ? 'default' : 'outline'}
                size="sm"
                onClick={() => save({ restTimerEnabled: !s.restTimerEnabled })}
                role="switch"
                aria-checked={s.restTimerEnabled}
              >
                {s.restTimerEnabled ? 'On' : 'Off'}
              </Button>
            </div>

            <Separator />

            {/* Default rest time */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Default rest time</p>
                <p className="text-xs text-muted-foreground">Seconds between sets</p>
              </div>
              <Select
                value={String(s.defaultRestSeconds)}
                onValueChange={(v) => save({ defaultRestSeconds: parseInt(v) })}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REST_TIMES.map((sec) => (
                    <SelectItem key={sec} value={String(sec)}>
                      {sec}s{sec >= 60 ? ` (${Math.floor(sec / 60)}m${sec % 60 ? ` ${sec % 60}s` : ''})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Fitness goal */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Fitness goal</p>
                <p className="text-xs text-muted-foreground">Shown on your profile</p>
              </div>
              <Select
                value={user.fitnessGoal ?? ''}
                onValueChange={(v) => { updateProfile({ fitnessGoal: v || undefined }); toast({ title: 'Goal updated' }); }}
              >
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Not set" />
                </SelectTrigger>
                <SelectContent>
                  {FITNESS_GOALS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">About</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-1">
            <p>PulseTrack v1.0.0 — All 10 phases complete</p>
            <p>React 18 + TypeScript + Vite</p>
            <p>shadcn/ui + Tailwind CSS + Framer Motion</p>
            <p className="pt-1 text-primary/70">PWA-ready · Offline-first · Zero backend</p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
