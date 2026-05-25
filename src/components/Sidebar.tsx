import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Dumbbell, Library, BarChart2, Calendar,
  Target, Settings, LogOut, Zap, Activity, ClipboardList,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useWorkoutStore } from '../store/workoutStore';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { ThemeToggle } from './ThemeToggle';
import { getInitials, cn } from '../lib/utils';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
  { label: 'Workout',   path: '/app/workout',   icon: Dumbbell },
  { label: 'Exercises', path: '/app/exercises', icon: Library },
  { label: 'Programs',  path: '/app/programs',  icon: ClipboardList },
  { label: 'History',   path: '/app/history',   icon: Activity },
  { label: 'Analytics', path: '/app/analytics', icon: BarChart2 },
  { label: 'Calendar',  path: '/app/calendar',  icon: Calendar },
  { label: 'Goals',     path: '/app/goals',     icon: Target },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium no-underline transition-colors duration-150',
    isActive
      ? 'bg-accent text-foreground'
      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
  );

export function Sidebar() {
  const { currentUser, logout } = useAuthStore();
  const activeSession = useWorkoutStore((s) => s.activeSession);
  const navigate = useNavigate();

  return (
    <aside className="flex h-full w-60 flex-col border-r border-border bg-card">

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg gradient-pulse shadow-lg shadow-primary/30">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <span className="text-lg font-bold tracking-tight">PulseTrack</span>
      </div>

      <Separator />

      {/* Active workout banner */}
      {activeSession && (
        <Button
          variant="ghost"
          onClick={() => navigate('/app/workout')}
          className="mx-3 mt-3 flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/15 h-auto justify-start"
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          <span>Active workout — tap to resume</span>
        </Button>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 scrollbar-thin">
        <ul className="space-y-0.5 list-none m-0 p-0">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <li key={path}>
              <NavLink to={path} className={navLinkClass}>
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate">{label}</span>
                {label === 'Workout' && activeSession && (
                  <Badge variant="pulse" className="text-[10px] px-1.5 py-0 leading-none">
                    Live
                  </Badge>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <Separator />

      {/* Bottom actions */}
      <div className="px-3 py-3 space-y-0.5">
        <NavLink to="/app/settings" className={navLinkClass}>
          <Settings className="h-4 w-4 shrink-0" />
          <span className="flex-1 truncate">Settings</span>
        </NavLink>

        {/* Theme toggle */}
        <ThemeToggle showLabel />

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground"
          onClick={logout}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Sign out
        </Button>
      </div>

      {/* User profile */}
      {currentUser && (
        <>
          <Separator />
          <NavLink
            to="/app/profile"
            className="flex items-center gap-3 p-4 transition-colors hover:bg-accent/50 no-underline"
          >
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="text-xs font-semibold gradient-pulse text-white">
                {getInitials(currentUser.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{currentUser.name}</p>
              <p className="truncate text-xs text-muted-foreground">{currentUser.email}</p>
            </div>
          </NavLink>
        </>
      )}
    </aside>
  );
}
