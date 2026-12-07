import { zodResolver } from '@hookform/resolvers/zod';
import {
  Bell,
  Cloud,
  Download,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { DIFFICULTY_LEVELS, EQUIPMENT_TYPES } from '../config/constants';
import { envConfig } from '../config/env';
import {
  Button,
  Card,
  ConfirmDialog,
  Input,
  Modal,
  Select,
  Textarea,
} from '../components/ui/Primitives';
import { authService } from '../services/authService';
import {
  buildExportFilename,
  exportUserFitnessDataJson,
  triggerFileDownload,
} from '../services/exportService';
import { getDataProvider } from '../repositories/DataProvider';
import { useAppStore } from '../stores/useAppStore';
import type { EquipmentType } from '../types/domain';
import { sanitizeText } from '../utils/sanitize';
import { profileFormSchema, type ProfileFormValues } from '../validation/schemas';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function ProfilePage() {
  const profile = useAppStore((s) => s.profile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const clearAllUserData = useAppStore((s) => s.clearAllUserData);
  const pushToast = useAppStore((s) => s.pushToast);

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema) as never,
    values: profile
      ? {
          displayName: profile.displayName,
          fitnessLevel: profile.fitnessLevel,
          trainingGoalsSummary: profile.trainingGoalsSummary,
          preferredDurationMinutes: profile.preferredDurationMinutes,
          dailyMoveMinutesTarget: profile.dailyMoveMinutesTarget,
          dailyExerciseMinutesTarget: profile.dailyExerciseMinutesTarget,
          weeklyWorkoutsTarget: profile.weeklyWorkoutsTarget,
          dailyWaterTargetMl: profile.dailyWaterTargetMl,
        }
      : undefined,
  });

  if (!profile) return null;

  const onSubmitProfile = async (values: ProfileFormValues) => {
    await updateProfile({
      ...profile,
      displayName: sanitizeText(values.displayName, 50),
      fitnessLevel: values.fitnessLevel,
      trainingGoalsSummary: sanitizeText(values.trainingGoalsSummary, 240),
      preferredDurationMinutes: values.preferredDurationMinutes,
      dailyMoveMinutesTarget: values.dailyMoveMinutesTarget,
      dailyExerciseMinutesTarget: values.dailyExerciseMinutesTarget,
      weeklyWorkoutsTarget: values.weeklyWorkoutsTarget,
      dailyWaterTargetMl: values.dailyWaterTargetMl,
    });
  };

  const toggleEquipment = async (eq: EquipmentType) => {
    const exists = profile.availableEquipment.includes(eq);
    const next = exists
      ? profile.availableEquipment.filter((e) => e !== eq)
      : [...profile.availableEquipment, eq];
    await updateProfile({ ...profile, availableEquipment: next });
  };

  const toggleTrainingDay = async (dayIdx: number) => {
    const exists = profile.preferredTrainingDays.includes(dayIdx);
    const next = exists
      ? profile.preferredTrainingDays.filter((d) => d !== dayIdx)
      : [...profile.preferredTrainingDays, dayIdx].sort();
    await updateProfile({ ...profile, preferredTrainingDays: next });
  };

  const requestBrowserNotifications = async () => {
    if (typeof Notification === 'undefined') {
      pushToast('Browser notifications are not supported in this browser.', 'warning');
      return;
    }
    const perm = await Notification.requestPermission();
    const granted = perm === 'granted';
    await updateProfile({
      ...profile,
      notifications: {
        ...profile.notifications,
        browserNotificationsEnabled: granted,
      },
    });
    pushToast(
      granted ? 'Browser notifications enabled' : 'Notification permission declined',
      granted ? 'success' : 'info',
    );
  };

  const handleExport = async () => {
    const json = await exportUserFitnessDataJson(getDataProvider());
    triggerFileDownload(buildExportFilename(), json);
    pushToast('Fitness data exported as JSON', 'success');
  };

  const handleAuthSubmit = async (mode: 'signin' | 'signup' | 'reset') => {
    setAuthMessage(null);
    if (!authEmail.trim()) {
      setAuthMessage('Please enter an email address.');
      return;
    }
    if (mode === 'reset') {
      const res = await authService.requestPasswordReset(authEmail.trim());
      setAuthMessage(res.message);
      return;
    }
    if (authPassword.length < 8) {
      setAuthMessage('Password must be at least 8 characters.');
      return;
    }
    const res =
      mode === 'signin'
        ? await authService.signIn(authEmail.trim(), authPassword)
        : await authService.signUp(authEmail.trim(), authPassword, profile.displayName);
    setAuthMessage(res.message);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6]">
          Profile, Preferences & Account Architecture
        </h2>
        <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
          Customize units, training targets, equipment, and manage your local IndexedDB or cloud backend configuration.
        </p>
      </div>

      {/* Personalization Form */}
      <Card className="p-6">
        <form onSubmit={handleSubmit(onSubmitProfile)} className="space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-[#E4E4DF] dark:border-[#232832] pb-4">
            <div>
              <h3 className="text-base font-semibold">Training Profile</h3>
              <p className="text-xs text-[#707784]">
                Used by Kineta to tailor workout recommendations and targets
              </p>
            </div>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              Save Profile
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Display Name"
              error={errors.displayName?.message}
              {...register('displayName')}
            />
            <Select label="Fitness Level" {...register('fitnessLevel')}>
              {DIFFICULTY_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            label="Primary Training Focus"
            rows={2}
            {...register('trainingGoalsSummary')}
          />

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <Input
              label="Session (min)"
              type="number"
              {...register('preferredDurationMinutes')}
            />
            <Input
              label="Move Goal (min)"
              type="number"
              {...register('dailyMoveMinutesTarget')}
            />
            <Input
              label="Train Goal (min)"
              type="number"
              {...register('dailyExerciseMinutesTarget')}
            />
            <Input
              label="Weekly Workouts"
              type="number"
              {...register('weeklyWorkoutsTarget')}
            />
            <Input
              label="Water Goal (ml)"
              type="number"
              {...register('dailyWaterTargetMl')}
            />
          </div>
        </form>
      </Card>

      {/* Units, Theme, Days & Equipment */}
      <Card className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Measurement Units</h3>
            <div className="flex gap-2">
              {(['metric', 'imperial'] as const).map((unit) => (
                <Button
                  key={unit}
                  size="sm"
                  variant={profile.unitSystem === unit ? 'primary' : 'secondary'}
                  onClick={() => updateProfile({ ...profile, unitSystem: unit })}
                >
                  {unit === 'metric' ? 'Metric (kg, km, ml)' : 'Imperial (lb, mi, fl oz)'}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Appearance Theme</h3>
            <div className="flex gap-2">
              {(['light', 'dark'] as const).map((t) => (
                <Button
                  key={t}
                  size="sm"
                  variant={profile.theme === t ? 'primary' : 'secondary'}
                  onClick={() => updateProfile({ ...profile, theme: t })}
                >
                  {t === 'light' ? 'Light Editorial' : 'Dark Studio'}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-[#E4E4DF] dark:border-[#232832]">
          <h3 className="text-sm font-semibold">Preferred Training Days</h3>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((day, idx) => {
              const active = profile.preferredTrainingDays.includes(idx);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleTrainingDay(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                    active
                      ? 'bg-[#111317] text-white dark:bg-[#F3F4F6] dark:text-[#111317] border-transparent'
                      : 'border-[#E4E4DF] dark:border-[#232832] text-[#4B515C] dark:text-[#B4BAC4]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-[#E4E4DF] dark:border-[#232832]">
          <h3 className="text-sm font-semibold">Available Equipment</h3>
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT_TYPES.map((eq) => {
              const active = profile.availableEquipment.includes(eq);
              return (
                <button
                  key={eq}
                  type="button"
                  onClick={() => toggleEquipment(eq)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                    active
                      ? 'bg-[#E84D27] text-white border-transparent'
                      : 'border-[#E4E4DF] dark:border-[#232832] text-[#4B515C] dark:text-[#B4BAC4]'
                  }`}
                >
                  {eq}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Notifications & Cloud Account Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#E84D27]" />
            <h3 className="text-base font-semibold">Notification Preferences</h3>
          </div>
          <div className="space-y-3 text-sm">
            {[
              {
                key: 'inAppReminders' as const,
                label: 'In-app session reminders',
              },
              {
                key: 'goalMilestones' as const,
                label: 'Goal & achievement notifications',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 cursor-pointer"
              >
                <span className="text-[#4B515C] dark:text-[#B4BAC4]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={profile.notifications[item.key]}
                  onChange={(e) =>
                    updateProfile({
                      ...profile,
                      notifications: {
                        ...profile.notifications,
                        [item.key]: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 accent-[#E84D27]"
                />
              </label>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E4E4DF] dark:border-[#232832] space-y-2">
            <p className="text-xs text-[#707784]">
              Browser notifications are optional and never requested automatically on load. Push delivery when closed requires a configured push service.
            </p>
            <Button size="sm" variant="secondary" onClick={requestBrowserNotifications}>
              {profile.notifications.browserNotificationsEnabled
                ? 'Browser Alerts Granted'
                : 'Enable Browser Notifications'}
            </Button>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[#E84D27]" />
            <h3 className="text-base font-semibold">Account & Cloud Sync</h3>
          </div>
          <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4] leading-relaxed">
            {envConfig.isSupabaseConfigured
              ? 'Supabase environment variables detected. Sign in to synchronize private fitness records via Row Level Security.'
              : 'Currently running in Local Demo Mode using browser IndexedDB. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable Supabase Auth & PostgreSQL sync.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setAuthModalOpen(true)}>
              Account Sign-In / Setup
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPrivacyModalOpen(true)}>
              <ShieldCheck className="w-4 h-4" />
              Privacy & Terms
            </Button>
          </div>
        </Card>
      </div>

      {/* Data Ownership & Demo Controls */}
      <Card className="p-6 space-y-4">
        <h3 className="text-base font-semibold">Data Ownership & Demo Mode Controls</h3>
        <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4]">
          Your local training history, custom workouts, nutrition logs, and preferences belong to you. Export a complete JSON archive or reset demo data anytime.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4" />
            Export My Data (JSON)
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setResetConfirmOpen(true)}
          >
            <RefreshCw className="w-4 h-4" />
            Reset Demo Data
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setClearConfirmOpen(true)}
            className="text-red-600 dark:text-red-400"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Local Data
          </Button>
        </div>
      </Card>

      {/* Modals */}
      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Demo Data?"
        message="This restores the default sample workouts, activities, goals, and schedule in IndexedDB."
        confirmLabel="Reset Demo Data"
        onConfirm={async () => {
          await resetDemoData();
          setResetConfirmOpen(false);
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />

      <ConfirmDialog
        open={clearConfirmOpen}
        title="Clear All Local Data?"
        message="This permanently deletes all locally stored sessions, activities, custom workouts, nutrition entries, and goals from IndexedDB."
        confirmLabel="Clear Everything"
        danger
        onConfirm={async () => {
          await clearAllUserData();
          setClearConfirmOpen(false);
        }}
        onCancel={() => setClearConfirmOpen(false)}
      />

      <Modal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        title="Supabase Cloud Authentication"
        subtitle={
          envConfig.isSupabaseConfigured
            ? 'Connected to Supabase Auth'
            : 'Local Demo Mode (Credentials not yet configured)'
        }
      >
        <div className="space-y-4">
          {authMessage && (
            <div className="p-3 rounded-xl bg-[#EFEFEA] dark:bg-[#1B1F26] text-xs text-[#111317] dark:text-[#F3F4F6]">
              {authMessage}
            </div>
          )}
          <Input
            label="Email"
            type="email"
            placeholder="athlete@example.com"
            value={authEmail}
            onChange={(e) => setAuthEmail(e.target.value)}
          />
          <Input
            label="Password"
            type="password"
            placeholder="Minimum 8 characters"
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}
          />
          <div className="flex flex-wrap gap-2 pt-2">
            <Button size="sm" onClick={() => handleAuthSubmit('signin')}>
              Sign In
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleAuthSubmit('signup')}
            >
              Create Account
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleAuthSubmit('reset')}
            >
              Reset Password
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
        title="Privacy & Terms Overview"
      >
        <div className="space-y-3 text-xs text-[#4B515C] dark:text-[#B4BAC4] leading-relaxed">
          <p>
            <strong>Local-First Storage:</strong> In Local Demo Mode, Kineta stores your fitness records solely inside your browser’s IndexedDB storage. No personal fitness data is transmitted to external servers.
          </p>
          <p>
            <strong>Cloud Sync (Optional):</strong> When configured with your own Supabase project, private user records are protected by PostgreSQL Row Level Security policies restricting read/write access to the authenticated user ID.
          </p>
          <p>
            <strong>Educational Disclaimer:</strong> Kineta workout programs, calorie MET estimates, and nutrition logs are educational tools and do not constitute medical diagnosis or treatment. Review full legal templates in <code>docs/PRIVACY_AND_TERMS.md</code> before public commercial launch.
          </p>
        </div>
      </Modal>
    </div>
  );
}
