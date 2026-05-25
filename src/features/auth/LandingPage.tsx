import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, BarChart2, Dumbbell, Target, Shield, Wifi } from 'lucide-react';
import { Button } from '../../components/ui/button';

const FEATURES = [
  { icon: Dumbbell, title: 'Smart Workout Tracking', desc: 'Log sets, reps, weight and RPE with auto-save on every change.' },
  { icon: BarChart2, title: 'Progress Analytics', desc: 'Volume tracking, strength curves and PR history from your local data.' },
  { icon: Target, title: 'Goal System', desc: 'Set strength, consistency and body composition goals with milestone tracking.' },
  { icon: Shield, title: 'Private by Default', desc: 'Zero backend. All data lives on your device — yours forever.' },
  { icon: Wifi, title: 'Works Offline', desc: 'Full functionality with no internet connection, ever.' },
  { icon: Zap, title: '56-Exercise Library', desc: 'Built-in exercises plus create your own custom movements.' },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-pulse">
              <Zap className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold">PulseTrack</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/login">Sign in</Link>
            </Button>
            <Button variant="pulse" size="sm" asChild>
              <Link to="/register">Get started free</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-4 pt-14 text-center">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[500px] w-[500px] rounded-full bg-primary/5 blur-[100px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative max-w-3xl"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            100% offline · No account needed on your server
          </div>

          <h1 className="mb-6 text-5xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            Train hard.{' '}
            <span className="text-gradient">Track smarter.</span>
          </h1>

          <p className="mb-8 text-lg text-muted-foreground sm:text-xl max-w-2xl mx-auto">
            PulseTrack is a premium workout tracker that runs entirely in your browser.
            No subscriptions. No cloud. Just you and your gains.
          </p>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button variant="pulse" size="lg" className="min-w-40 shadow-xl shadow-primary/20" asChild>
              <Link to="/register">Start tracking free</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/login">Sign in</Link>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <h2 className="text-3xl font-bold mb-3">Everything you need</h2>
          <p className="text-muted-foreground">Built for serious lifters who value their privacy.</p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-xl border border-border/50 bg-card p-6 hover:border-primary/30 transition-colors"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="mb-2 font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border/50 py-20 text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold mb-4">Ready to level up?</h2>
          <p className="text-muted-foreground mb-8">Create your account — it takes 10 seconds.</p>
          <Button variant="pulse" size="lg" className="shadow-xl shadow-primary/20" asChild>
            <Link to="/register">Get started free</Link>
          </Button>
        </motion.div>
      </section>
    </div>
  );
}
