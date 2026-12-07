import { Suspense, lazy, useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { QuickLogModal } from './components/modals/QuickLogModal';
import { Button, Card, ErrorBoundary, Skeleton, ToastRegion } from './components/ui/Primitives';
import { LiveWorkoutPlayer } from './components/workout/LiveWorkoutPlayer';
import { useAppStore } from './stores/useAppStore';

// Lazy-loaded pages for code splitting and fast initial bundle load
const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
);
const DiscoverPage = lazy(() =>
  import('./pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage })),
);
const WorkoutsPage = lazy(() =>
  import('./pages/WorkoutsPage').then((m) => ({ default: m.WorkoutsPage })),
);
const ExercisesPage = lazy(() =>
  import('./pages/ExercisesPage').then((m) => ({ default: m.ExercisesPage })),
);
const ActivityPage = lazy(() =>
  import('./pages/ActivityPage').then((m) => ({ default: m.ActivityPage })),
);
const ProgressPage = lazy(() =>
  import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage })),
);
const SchedulePage = lazy(() =>
  import('./pages/SchedulePage').then((m) => ({ default: m.SchedulePage })),
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);

function PageLoadingFallback() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}

export default function App() {
  const initialize = useAppStore((s) => s.initialize);
  const loading = useAppStore((s) => s.loading);
  const error = useAppStore((s) => s.error);
  const activeRoute = useAppStore((s) => s.activeRoute);
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  const [quickActivityOpen, setQuickActivityOpen] = useState(false);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#0B0D10] p-6 sm:p-10">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-12 w-48" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Skeleton className="lg:col-span-5 h-72" />
            <Skeleton className="lg:col-span-7 h-72" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F7F7F5] dark:bg-[#0B0D10] flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-6 text-center space-y-4">
          <h1 className="text-lg font-semibold">Unable to Load Local Data</h1>
          <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4]">{error}</p>
          <Button onClick={() => void initialize()}>Retry</Button>
        </Card>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <AppShell onOpenQuickActivity={() => setQuickActivityOpen(true)}>
        <Suspense fallback={<PageLoadingFallback />}>
          {activeRoute === 'home' && (
            <HomePage onOpenQuickActivity={() => setQuickActivityOpen(true)} />
          )}
          {activeRoute === 'discover' && <DiscoverPage />}
          {activeRoute === 'workouts' && <WorkoutsPage />}
          {activeRoute === 'exercises' && <ExercisesPage />}
          {activeRoute === 'activity' && (
            <ActivityPage onOpenQuickActivity={() => setQuickActivityOpen(true)} />
          )}
          {activeRoute === 'progress' && <ProgressPage />}
          {activeRoute === 'schedule' && <SchedulePage />}
          {activeRoute === 'profile' && <ProfilePage />}
        </Suspense>
      </AppShell>

      <LiveWorkoutPlayer />

      <QuickLogModal
        open={quickActivityOpen}
        onClose={() => setQuickActivityOpen(false)}
      />

      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </ErrorBoundary>
  );
}
