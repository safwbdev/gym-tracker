import { useState } from 'react';
import { motion } from 'framer-motion';
import { Dumbbell, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../components/ui/dialog';
import type { OnboardingChoice } from './auth.types';

export function OnboardingDialog() {
  const { pendingOnboarding, completeOnboarding, isSeedingData } = useAuthStore();
  const [chosen, setChosen] = useState<OnboardingChoice | null>(null);

  const handleChoice = async (choice: OnboardingChoice) => {
    setChosen(choice);
    await completeOnboarding(choice);
  };

  return (
    <Dialog open={pendingOnboarding} onOpenChange={() => {}}>
      <DialogContent className="max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-xl">Welcome to PulseTrack!</DialogTitle>
          <DialogDescription>
            Would you like some sample workouts to explore the app, or start with a clean slate?
          </DialogDescription>
        </DialogHeader>

        {isSeedingData ? (
          <div className="flex flex-col items-center gap-3 py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              {chosen === 'demo_data' ? 'Generating sample workouts...' : 'Setting up your account...'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleChoice('demo_data')}
              className="flex items-start gap-4 rounded-xl border-2 border-border hover:border-primary/40 bg-card hover:bg-primary/5 p-4 text-left transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">Start with sample workouts</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Get a few sample sessions so you can explore history, analytics, and the calendar right away.
                </p>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleChoice('clean')}
              className="flex items-start gap-4 rounded-xl border-2 border-border hover:border-border/80 bg-card p-4 text-left transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Dumbbell className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-sm">Start clean</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Begin with an empty account and track your own workouts from day one.
                </p>
              </div>
            </motion.button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
