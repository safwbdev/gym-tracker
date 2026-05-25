import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute';
import { useAppInit } from './app/useAppInit';
import { Skeleton } from './components/ui/skeleton';

// Eager loaded (public, tiny)
import { LandingPage } from './features/auth/LandingPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';

// Lazy loaded (authenticated, code-split per route)
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })));
const WorkoutPage = lazy(() => import('./features/workout/WorkoutPage').then(m => ({ default: m.WorkoutPage })));
const HistoryPage = lazy(() => import('./features/workout/HistoryPage').then(m => ({ default: m.HistoryPage })));
const ExercisesPage = lazy(() => import('./features/exercises/ExercisesPage').then(m => ({ default: m.ExercisesPage })));
const ProgramsPage = lazy(() => import('./features/programs/ProgramsPage').then(m => ({ default: m.ProgramsPage })));
const AnalyticsPage = lazy(() => import('./features/analytics/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })));
const CalendarPage = lazy(() => import('./features/calendar/CalendarPage').then(m => ({ default: m.CalendarPage })));
const GoalsPage = lazy(() => import('./features/goals/GoalsPage').then(m => ({ default: m.GoalsPage })));
const ProfilePage = lazy(() => import('./features/profile/ProfilePage').then(m => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import('./features/profile/ProfilePage').then(m => ({ default: m.SettingsPage })));

// Route-level loading fallback
function RouteFallback() {
  return (
    <div className="p-6 space-y-4 max-w-4xl mx-auto">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

// App boot loading
function BootScreen() {
  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 rounded-xl gradient-pulse flex items-center justify-center shadow-lg shadow-primary/30">
          <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-primary/60 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { isReady } = useAppInit();
  if (!isReady) return <BootScreen />;

  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Protected */}
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Suspense fallback={<RouteFallback />}><DashboardPage /></Suspense>} />
          <Route path="workout" element={<Suspense fallback={<RouteFallback />}><WorkoutPage /></Suspense>} />
          <Route path="history" element={<Suspense fallback={<RouteFallback />}><HistoryPage /></Suspense>} />
          <Route path="exercises" element={<Suspense fallback={<RouteFallback />}><ExercisesPage /></Suspense>} />
          <Route path="programs" element={<Suspense fallback={<RouteFallback />}><ProgramsPage /></Suspense>} />
          <Route path="analytics" element={<Suspense fallback={<RouteFallback />}><AnalyticsPage /></Suspense>} />
          <Route path="calendar" element={<Suspense fallback={<RouteFallback />}><CalendarPage /></Suspense>} />
          <Route path="goals" element={<Suspense fallback={<RouteFallback />}><GoalsPage /></Suspense>} />
          <Route path="profile" element={<Suspense fallback={<RouteFallback />}><ProfilePage /></Suspense>} />
          <Route path="settings" element={<Suspense fallback={<RouteFallback />}><SettingsPage /></Suspense>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
