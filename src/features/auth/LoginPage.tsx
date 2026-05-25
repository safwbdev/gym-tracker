import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Zap, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from './useAuth';
import { useAuthStore } from '../../store/authStore';
import { useGoalStore } from '../../store/goalStore';
import { useWorkoutStore } from '../../store/workoutStore';
import { useProgramStore } from '../../store/programStore';
import { useToast } from '../../hooks/use-toast';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../components/ui/card';
import { DEMO_EMAIL, DEMO_PASSWORD } from './auth.types';

const schema = z.object({
  email:    z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const [showPw, setShowPw]         = useState(false);
  const [serverError, setServerError] = useState('');
  const { login, loginAsDemo, isLoading } = useAuth();
  const hydrateGoals    = useGoalStore((s) => s.hydrate);
  const hydrateWorkouts = useWorkoutStore((s) => s.hydrate);
  const hydratePrograms = useProgramStore((s) => s.hydrate);
  const { toast } = useToast();
  const navigate  = useNavigate();
  const location  = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/app/dashboard';

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  // Standard login — hydration handled by useAppInit effect
  const onSubmit = async (data: FormData) => {
    setServerError('');
    const result = await login(data.email, data.password);
    if (result.success) {
      toast({ title: 'Welcome back!' });
      navigate(from, { replace: true });
    } else {
      setServerError(result.error ?? 'Login failed');
    }
  };

  // Demo login — seed data first, then hydrate stores immediately so
  // the dashboard renders with full data on the very first paint.
  const handleDemoLogin = async () => {
    setServerError('');
    const result = await loginAsDemo();
    if (!result.success) {
      setServerError(result.error ?? 'Demo login failed');
      return;
    }

    // loginAsDemo awaits seedDemoData internally, so storage is fully
    // populated here. Hydrate all stores before navigating so the
    // dashboard never shows empty goals/workouts/programs.
    const { currentUser } = useAuthStore.getState();
    if (currentUser) {
      hydrateGoals(currentUser.id);
      hydratePrograms(currentUser.id);
      await hydrateWorkouts(currentUser.id);
    }

    toast({
      title: 'Welcome to PulseTrack!',
      description: '90 days of workout history loaded.',
    });
    navigate('/app/dashboard', { replace: true });
  };

  const fillDemoCredentials = () => {
    setValue('email', DEMO_EMAIL);
    setValue('password', DEMO_PASSWORD);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl gradient-pulse shadow-xl shadow-primary/30">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to PulseTrack</p>
          </div>
        </div>

        {/* Demo banner */}
        <div className="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-sm font-medium text-center mb-1">No sign-up needed</p>
          <p className="text-xs text-muted-foreground text-center mb-3">
            90 days of workouts, goals, analytics and programs — ready instantly
          </p>
          <Button
            variant="pulse"
            className="w-full gap-2"
            onClick={handleDemoLogin}
            disabled={isLoading}
          >
            {isLoading
              ? <><Loader2 className="h-4 w-4 animate-spin" />Loading demo data...</>
              : 'Try Demo Account'
            }
          </Button>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="mt-2 w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Or fill credentials: demo@pulsetrack.app / Demo123!
          </button>
        </div>

        <div className="relative mb-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-background px-2 text-muted-foreground">or sign in with your account</span>
          </div>
        </div>

        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Sign in</CardTitle>
            <CardDescription>Enter your email and password</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              {serverError && (
                <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2 text-sm text-destructive">
                  {serverError}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email" type="email" placeholder="you@example.com"
                  autoComplete="email" {...register('email')}
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="pr-10"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowPw(!showPw)}
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-3 pt-2">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign in'}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                No account?{' '}
                <Link to="/register" className="text-primary hover:underline font-medium">
                  Create one free
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
