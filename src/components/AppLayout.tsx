import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { MobileHeader } from './MobileHeader';
import { TooltipProvider } from './ui/tooltip';
import { Toaster } from './ui/toaster';
import { PageTransition } from './PageTransition';
import { OnboardingDialog } from '../features/auth/OnboardingDialog';
import { useTheme } from '../hooks/use-theme';

export function AppLayout() {
  const location = useLocation();

  // Keep theme class on <html> synced with user settings
  useTheme();

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        <div className="hidden lg:flex lg:flex-shrink-0">
          <Sidebar />
        </div>

        <div className="flex flex-1 flex-col overflow-hidden">
          <MobileHeader />

          <main className="flex-1 overflow-y-auto scrollbar-thin">
            <AnimatePresence mode="wait" initial={false}>
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </main>
        </div>
      </div>

      <OnboardingDialog />
      <Toaster />
    </TooltipProvider>
  );
}
