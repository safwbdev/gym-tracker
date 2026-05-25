import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Menu, X, LayoutDashboard, Dumbbell, Library,
  BarChart2, Calendar, Target, Settings, LogOut,
  Activity, Zap, ClipboardList,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { useWorkoutStore } from '../store/workoutStore';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Separator } from './ui/separator';
import { ThemeToggle } from './ThemeToggle';
import { cn, getInitials } from '../lib/utils';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
  { label: 'Workout', path: '/app/workout', icon: Dumbbell },
  { label: 'Exercises', path: '/app/exercises', icon: Library },
  { label: 'Programs', path: '/app/programs', icon: ClipboardList },
  { label: 'History', path: '/app/history', icon: Activity },
  { label: 'Analytics', path: '/app/analytics', icon: BarChart2 },
  { label: 'Calendar', path: '/app/calendar', icon: Calendar },
  { label: 'Goals', path: '/app/goals', icon: Target },
  { label: 'Settings', path: '/app/settings', icon: Settings },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium no-underline transition-colors duration-150',
    isActive
      ? 'bg-accent text-foreground'
      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
  );

export function MobileHeader() {
  const [open, setOpen] = useState(false);
  const { currentUser, logout } = useAuthStore();
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const navigate = useNavigate();

  return (
    <>
      {/* Top bar */}
      <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-pulse">
            <Zap className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="font-bold tracking-tight">PulseTrack</span>
        </div>

        <div className="flex items-center gap-1">
          {activeSession && (
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary h-auto hover:bg-primary/15"
              onClick={() => { navigate('/app/workout'); setOpen(false); }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Live
            </Button>
          )}
          <ThemeToggle />
          <Button variant="ghost" size="icon-sm" onClick={() => setOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-card lg:hidden"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-4 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-pulse shadow-lg">
                    <Zap className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-lg font-bold">PulseTrack</span>
                </div>
                <Button variant="ghost" size="icon-sm" onClick={() => setOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <Separator />

              {/* Nav links */}
              <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
                {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    onClick={() => setOpen(false)}
                    className={navLinkClass}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 truncate">{label}</span>
                    {label === 'Workout' && activeSession && (
                      <Badge variant="pulse" className="text-[10px] px-1.5 py-0 leading-none">Live</Badge>
                    )}
                  </NavLink>
                ))}
              </nav>

              <Separator />

              {/* user + sign out */}
              {currentUser && (
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarFallback className="text-xs gradient-pulse text-white">
                        {getInitials(currentUser.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{currentUser.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{currentUser.email}</p>
                    </div>
                  </div>
                  <ThemeToggle showLabel />

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2"
                    onClick={() => { logout(); setOpen(false); }}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
