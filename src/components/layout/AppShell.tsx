import {
  Activity,
  BarChart3,
  Calendar,
  Compass,
  Dumbbell,
  Home,
  Library,
  Menu,
  Moon,
  Play,
  Sun,
  User,
  Bell,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { envConfig } from '../../config/env';
import { useAppStore } from '../../stores/useAppStore';
import type { AppRoute } from '../../types/domain';
import { BrandMark } from '../visuals/BrandMark';
import { Button, Drawer } from '../ui/Primitives';

interface NavItem {
  route: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { route: 'home', label: 'Home', icon: Home },
  { route: 'discover', label: 'Discover', icon: Compass },
  { route: 'workouts', label: 'Workouts', icon: Dumbbell },
  { route: 'exercises', label: 'Exercises', icon: Library },
  { route: 'activity', label: 'Activity', icon: Activity },
  { route: 'progress', label: 'Progress', icon: BarChart3 },
  { route: 'schedule', label: 'Schedule', icon: Calendar },
  { route: 'profile', label: 'Profile', icon: User },
];

const MOBILE_TABS: NavItem[] = [
  { route: 'home', label: 'Home', icon: Home },
  { route: 'discover', label: 'Discover', icon: Compass },
  { route: 'workouts', label: 'Workouts', icon: Dumbbell },
  { route: 'progress', label: 'Progress', icon: BarChart3 },
  { route: 'schedule', label: 'Schedule', icon: Calendar },
];

const PAGE_TITLES: Record<AppRoute, string> = {
  home: 'Daily Overview',
  discover: 'Programs & Challenges',
  workouts: 'Workouts & Builder',
  exercises: 'Exercise Library',
  activity: 'Activity & Wellness',
  progress: 'Progress & Analytics',
  schedule: 'Training Calendar',
  profile: 'Profile & Settings',
};

export function AppShell({
  children,
  onOpenQuickActivity,
}: {
  children: React.ReactNode;
  onOpenQuickActivity: () => void;
}) {
  const activeRoute = useAppStore((s) => s.activeRoute);
  const setActiveRoute = useAppStore((s) => s.setActiveRoute);
  const profile = useAppStore((s) => s.profile);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const activeDraft = useAppStore((s) => s.activeDraft);
  const setLivePlayerOpen = useAppStore((s) => s.setLivePlayerOpen);

  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex bg-[#F7F7F5] dark:bg-[#0B0D10] text-[#111317] dark:text-[#F3F4F6]">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 border-r border-[#E4E4DF] dark:border-[#232832] bg-white dark:bg-[#13161B] sticky top-0 h-screen"
      >
        <div className="px-5 h-16 flex items-center border-b border-[#E4E4DF] dark:border-[#232832]">
          <button
            type="button"
            onClick={() => setActiveRoute('home')}
            className="cursor-pointer rounded-lg"
            aria-label="Kineta Home"
          >
            <BrandMark />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => setActiveRoute(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#111317] text-white dark:bg-[#F3F4F6] dark:text-[#111317]'
                    : 'text-[#4B515C] dark:text-[#B4BAC4] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] hover:text-[#111317] dark:hover:text-[#F3F4F6]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E4E4DF] dark:border-[#232832] space-y-2">
          <div className="text-xs text-[#707784] dark:text-[#7C8492]">
            {envConfig.dataProvider === 'supabase' ? 'Cloud Sync Ready' : 'Local Demo Mode (IndexedDB)'}
          </div>
          {profile && (
            <button
              type="button"
              onClick={() => setActiveRoute('profile')}
              className="w-full flex items-center justify-between gap-2 text-left text-xs font-medium text-[#111317] dark:text-[#F3F4F6] hover:text-[#E84D27] cursor-pointer truncate"
            >
              <span className="truncate">{profile.displayName}</span>
              <span className="text-[#707784] dark:text-[#7C8492] shrink-0">
                {profile.unitSystem === 'metric' ? 'kg / km' : 'lb / mi'}
              </span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Desktop & Mobile <= 56px height) */}
        <header className="sticky top-0 z-30 h-14 bg-[#F7F7F5]/95 dark:bg-[#0B0D10]/95 backdrop-blur-md border-b border-[#E4E4DF] dark:border-[#232832] px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#111317] dark:text-[#F3F4F6] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#111317] dark:text-[#F3F4F6] truncate">
              {PAGE_TITLES[activeRoute]}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={profile?.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4B515C] dark:text-[#B4BAC4] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer"
            >
              {profile?.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4B515C] dark:text-[#B4BAC4] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E84D27] text-white text-[10px] font-mono font-semibold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <Button size="sm" onClick={onOpenQuickActivity} className="hidden sm:inline-flex">
              Log Activity
            </Button>
          </div>
        </header>

        {/* Interrupted Active Workout Resume Banner */}
        {activeDraft && (
          <div className="bg-[#111317] text-white px-4 lg:px-8 py-2.5 flex items-center justify-between gap-4 border-b border-[#232832]">
            <div className="min-w-0 text-xs sm:text-sm">
              <span className="font-medium">Workout in progress:</span>{' '}
              <span className="text-white/80 truncate">{activeDraft.workoutTitle}</span>
            </div>
            <Button size="sm" onClick={() => setLivePlayerOpen(true)}>
              <Play className="w-3.5 h-3.5" />
              Resume
            </Button>
          </div>
        )}

        {/* Content Viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (56px height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 pb-safe bg-white/95 dark:bg-[#13161B]/95 backdrop-blur-md border-t border-[#E4E4DF] dark:border-[#232832] grid grid-cols-5 items-center"
      >
        {MOBILE_TABS.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => setActiveRoute(item.route)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] cursor-pointer transition-colors ${
                active
                  ? 'text-[#E84D27] dark:text-[#F25F3A]'
                  : 'text-[#707784] dark:text-[#7C8492]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium mt-0.5 tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Full Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] bg-white dark:bg-[#13161B] h-full flex flex-col border-r border-[#E4E4DF] dark:border-[#232832]">
            <div className="px-5 h-14 flex items-center justify-between border-b border-[#E4E4DF] dark:border-[#232832]">
              <BrandMark />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4B515C] dark:text-[#B4BAC4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 space-y-1 flex-1 overflow-y-auto">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = activeRoute === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => {
                      setActiveRoute(item.route);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-[#111317] text-white dark:bg-[#F3F4F6] dark:text-[#111317]'
                        : 'text-[#4B515C] dark:text-[#B4BAC4]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      <Drawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
        subtitle={`${unreadCount} unread`}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-[#707784] dark:text-[#7C8492]">
            In-app reminders & milestones
          </span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllNotificationsRead}>
              Mark all read
            </Button>
          )}
        </div>
        {notifications.length === 0 ? (
          <p className="text-sm text-[#707784]">No notifications yet.</p>
        ) : (
          <div className="divide-y divide-[#E4E4DF] dark:divide-[#232832]">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`py-3.5 space-y-1.5 ${n.read ? 'opacity-65' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[#111317] dark:text-[#F3F4F6]">
                    {n.title}
                  </h3>
                  <span className="text-[11px] text-[#707784] uppercase tracking-wide shrink-0">
                    {n.category}
                  </span>
                </div>
                <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4] leading-relaxed">
                  {n.message}
                </p>
                <div className="flex items-center gap-3 pt-1">
                  {n.actionRoute && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRoute(n.actionRoute!);
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                      }}
                      className="text-xs font-medium text-[#E84D27] hover:underline cursor-pointer"
                    >
                      Open
                    </button>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="text-xs text-[#707784] hover:text-[#111317] dark:hover:text-white cursor-pointer"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
}
