import { create } from 'zustand';
import { getDataProvider } from '../repositories/DataProvider';
import { computeAchievements } from '../services/achievementsService';
import type {
  ActiveWorkoutDraft,
  ActivityRecord,
  AppNotification,
  AppRoute,
  Exercise,
  FitnessGoal,
  NutritionEntry,
  ProgramEnrollment,
  ScheduleEvent,
  UserProfile,
  WellnessEntry,
  WorkoutProgram,
  WorkoutSessionLog,
  WorkoutTemplate,
} from '../types/domain';
import { addDaysToDateKey, toLocalDateKey } from '../utils/date';
import { createId } from '../utils/sanitize';

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface AppState {
  initialized: boolean;
  loading: boolean;
  error: string | null;
  activeRoute: AppRoute;

  profile: UserProfile | null;
  exercises: Exercise[];
  favoriteExerciseIds: string[];
  workoutTemplates: WorkoutTemplate[];
  programs: WorkoutProgram[];
  enrollments: ProgramEnrollment[];
  sessionLogs: WorkoutSessionLog[];
  activeDraft: ActiveWorkoutDraft | null;
  isLivePlayerOpen: boolean;

  activities: ActivityRecord[];
  goals: FitnessGoal[];
  scheduleEvents: ScheduleEvent[];
  nutritionEntries: NutritionEntry[];
  wellnessEntries: WellnessEntry[];
  notifications: AppNotification[];
  toasts: ToastMessage[];

  setActiveRoute: (route: AppRoute) => void;
  setLivePlayerOpen: (open: boolean) => void;
  pushToast: (title: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  initialize: () => Promise<void>;
  refreshAll: () => Promise<void>;

  toggleFavoriteExercise: (exerciseId: string) => Promise<void>;
  saveCustomWorkout: (template: WorkoutTemplate) => Promise<void>;
  deleteCustomWorkout: (id: string) => Promise<void>;

  startWorkout: (
    template: WorkoutTemplate,
    programContext?: { programId: string; programSessionId: string },
  ) => Promise<void>;
  updateActiveDraft: (draft: ActiveWorkoutDraft) => Promise<void>;
  finishActiveWorkout: (
    finalDraft: ActiveWorkoutDraft,
    totalDurationSec: number,
    completionStatus: 'completed' | 'partial',
    notes: string,
  ) => Promise<WorkoutSessionLog>;
  abandonActiveWorkout: () => Promise<void>;

  enrollInProgram: (programId: string) => Promise<{ ok: boolean; message: string }>;
  setEnrollmentStatus: (enrollmentId: string, status: 'active' | 'paused') => Promise<void>;
  leaveProgram: (enrollmentId: string) => Promise<void>;

  saveActivity: (record: ActivityRecord) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;

  saveGoal: (goal: FitnessGoal) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  saveScheduleEvent: (event: ScheduleEvent) => Promise<void>;
  deleteScheduleEvent: (id: string) => Promise<void>;

  saveNutritionEntry: (entry: NutritionEntry) => Promise<void>;
  deleteNutritionEntry: (id: string) => Promise<void>;
  saveWellnessEntry: (entry: WellnessEntry) => Promise<void>;
  addWaterMl: (date: string, deltaMl: number) => Promise<void>;

  updateProfile: (profile: UserProfile) => Promise<void>;
  toggleTheme: () => Promise<void>;

  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  resetDemoData: () => Promise<void>;
  clearAllUserData: () => Promise<void>;
}

function applyThemeToDom(theme: 'light' | 'dark'): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  loading: true,
  error: null,
  activeRoute: 'home',

  profile: null,
  exercises: [],
  favoriteExerciseIds: [],
  workoutTemplates: [],
  programs: [],
  enrollments: [],
  sessionLogs: [],
  activeDraft: null,
  isLivePlayerOpen: false,

  activities: [],
  goals: [],
  scheduleEvents: [],
  nutritionEntries: [],
  wellnessEntries: [],
  notifications: [],
  toasts: [],

  setActiveRoute: (route) => set({ activeRoute: route }),
  setLivePlayerOpen: (open) => set({ isLivePlayerOpen: open }),

  pushToast: (title, tone = 'info') => {
    const id = createId('toast');
    set((state) => ({ toasts: [...state.toasts, { id, title, tone }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 3600);
  },

  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  initialize: async () => {
    set({ loading: true, error: null });
    try {
      const repo = getDataProvider();
      await repo.ensureSeeded();
      await get().refreshAll();
      set({ initialized: true, loading: false });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load local fitness data.';
      set({ loading: false, error: msg });
    }
  },

  refreshAll: async () => {
    const repo = getDataProvider();
    const [
      profile,
      exercises,
      favoriteExerciseIds,
      workoutTemplates,
      programs,
      enrollments,
      sessionLogs,
      activeDraft,
      activities,
      goals,
      scheduleEvents,
      nutritionEntries,
      wellnessEntries,
      notifications,
    ] = await Promise.all([
      repo.profile.getProfile(),
      repo.exercises.listExercises(),
      repo.exercises.getFavoriteIds(),
      repo.workouts.listTemplates(),
      repo.programs.listPrograms(),
      repo.programs.listEnrollments(),
      repo.workouts.listSessionLogs(),
      repo.workouts.getActiveDraft(),
      repo.activities.listActivities(),
      repo.goals.listGoals(),
      repo.schedule.listEvents(),
      repo.nutrition.listNutritionEntries(),
      repo.nutrition.listWellnessEntries(),
      repo.notifications.listNotifications(),
    ]);

    applyThemeToDom(profile.theme);

    set({
      profile,
      exercises,
      favoriteExerciseIds,
      workoutTemplates,
      programs,
      enrollments,
      sessionLogs,
      activeDraft,
      activities,
      goals,
      scheduleEvents,
      nutritionEntries,
      wellnessEntries,
      notifications,
    });
  },

  toggleFavoriteExercise: async (exerciseId) => {
    const repo = getDataProvider();
    const next = await repo.exercises.toggleFavorite(exerciseId);
    set({ favoriteExerciseIds: next });
  },

  saveCustomWorkout: async (template) => {
    const repo = getDataProvider();
    await repo.workouts.saveCustomTemplate(template);
    const workoutTemplates = await repo.workouts.listTemplates();
    set({ workoutTemplates });
    get().pushToast(`Saved "${template.title}"`, 'success');
  },

  deleteCustomWorkout: async (id) => {
    const repo = getDataProvider();
    await repo.workouts.deleteCustomTemplate(id);
    const workoutTemplates = await repo.workouts.listTemplates();
    set({ workoutTemplates });
    get().pushToast('Custom workout deleted', 'info');
  },

  startWorkout: async (template, programContext) => {
    const { exercises } = get();
    const logs = template.exercises.map((item) => {
      const ex = exercises.find((e) => e.id === item.exerciseId);
      const sets = Array.from({ length: item.sets }, (_, idx) => ({
        setNumber: idx + 1,
        completed: false,
        reps: item.reps,
        weightKg: item.weightKg,
        durationSec: item.durationSec,
      }));
      return {
        exerciseId: item.exerciseId,
        exerciseName: ex?.name ?? 'Exercise',
        sets,
        skipped: false,
      };
    });

    const draft: ActiveWorkoutDraft = {
      id: 'current-active-workout',
      workoutTemplateId: template.id,
      workoutTitle: template.title,
      programId: programContext?.programId,
      programSessionId: programContext?.programSessionId,
      startedAtEpochMs: Date.now(),
      accumulatedElapsedMs: 0,
      isPaused: false,
      lastResumedEpochMs: Date.now(),
      currentExerciseIndex: 0,
      currentSetIndex: 0,
      restRemainingSec: 0,
      isResting: false,
      logs,
      notes: '',
    };

    const repo = getDataProvider();
    await repo.workouts.saveActiveDraft(draft);
    set({ activeDraft: draft, isLivePlayerOpen: true });
  },

  updateActiveDraft: async (draft) => {
    const repo = getDataProvider();
    await repo.workouts.saveActiveDraft(draft);
    set({ activeDraft: draft });
  },

  finishActiveWorkout: async (finalDraft, totalDurationSec, completionStatus, notes) => {
    const repo = getDataProvider();
    const state = get();
    const template = state.workoutTemplates.find(
      (t) => t.id === finalDraft.workoutTemplateId,
    );
    const prevUnlocked = new Set(
      computeAchievements(
        state.sessionLogs,
        state.activities,
        state.enrollments,
        state.programs,
      )
        .filter((a) => a.unlocked)
        .map((a) => a.id),
    );

    let totalSetsCompleted = 0;
    let totalRepsCompleted = 0;
    let totalVolumeKg = 0;

    for (const ex of finalDraft.logs) {
      for (const s of ex.sets) {
        if (s.completed) {
          totalSetsCompleted += 1;
          const reps = s.reps ?? 0;
          totalRepsCompleted += reps;
          if (s.weightKg && reps > 0) {
            totalVolumeKg += s.weightKg * reps;
          }
        }
      }
    }

    const nowIso = new Date().toISOString();
    const sessionLog: WorkoutSessionLog = {
      id: createId('wlog'),
      workoutTemplateId: finalDraft.workoutTemplateId,
      workoutTitle: finalDraft.workoutTitle,
      category: template?.category ?? 'Strength Training',
      programId: finalDraft.programId,
      programSessionId: finalDraft.programSessionId,
      startedAt: new Date(finalDraft.startedAtEpochMs).toISOString(),
      completedAt: nowIso,
      durationSec: Math.max(1, totalDurationSec),
      exercises: finalDraft.logs,
      totalSetsCompleted,
      totalRepsCompleted,
      totalVolumeKg: Math.round(totalVolumeKg),
      notes,
      completionStatus,
      isDemoData: false,
    };

    await repo.workouts.saveSessionLog(sessionLog);
    await repo.workouts.saveActiveDraft(null);

    // Automatically record corresponding ActivityRecord so daily minutes & summaries stay unified
    const activityRecord: ActivityRecord = {
      id: createId('act'),
      date: toLocalDateKey(),
      category:
        template?.category === 'Recovery & Stretching' || template?.category === 'Mobility'
          ? 'Mobility'
          : 'Workout',
      title: finalDraft.workoutTitle,
      durationMinutes: Math.max(1, Math.round(totalDurationSec / 60)),
      notes: notes || `Completed ${totalSetsCompleted} sets in Kineta Live Workout.`,
      source: 'workout_session',
      isDemoData: false,
      createdAt: nowIso,
    };
    await repo.activities.saveActivity(activityRecord);

    // Update program enrollment progress if launched from a program session
    if (finalDraft.programId && finalDraft.programSessionId) {
      const enr = state.enrollments.find((e) => e.programId === finalDraft.programId);
      const prog = state.programs.find((p) => p.id === finalDraft.programId);
      if (enr && !enr.completedSessionIds.includes(finalDraft.programSessionId)) {
        const nextCompleted = [...enr.completedSessionIds, finalDraft.programSessionId];
        const isDone = prog ? nextCompleted.length >= prog.sessions.length : false;
        await repo.programs.saveEnrollment({
          ...enr,
          completedSessionIds: nextCompleted,
          status: isDone ? 'completed' : enr.status,
          updatedAt: nowIso,
        });
      }
    }

    // Mark matching today's scheduled session complete
    const todayKey = toLocalDateKey();
    const matchingSchedule = state.scheduleEvents.find(
      (ev) =>
        ev.date === todayKey &&
        ev.status === 'scheduled' &&
        (ev.programSessionId === finalDraft.programSessionId ||
          ev.workoutTemplateId === finalDraft.workoutTemplateId),
    );
    if (matchingSchedule) {
      await repo.schedule.saveEvent({ ...matchingSchedule, status: 'completed' });
    }

    await state.refreshAll();

    // Check newly unlocked achievements
    const updatedState = get();
    const nextAchievements = computeAchievements(
      updatedState.sessionLogs,
      updatedState.activities,
      updatedState.enrollments,
      updatedState.programs,
    );
    for (const ach of nextAchievements) {
      if (ach.unlocked && !prevUnlocked.has(ach.id)) {
        await repo.notifications.saveNotification({
          id: createId('notif'),
          title: `Milestone Unlocked: ${ach.title}`,
          message: ach.description,
          category: 'milestone',
          read: false,
          createdAt: nowIso,
          actionRoute: 'progress',
        });
      }
    }
    const notifications = await repo.notifications.listNotifications();
    set({ activeDraft: null, notifications });
    get().pushToast('Workout saved to your training log', 'success');
    return sessionLog;
  },

  abandonActiveWorkout: async () => {
    const repo = getDataProvider();
    await repo.workouts.saveActiveDraft(null);
    set({ activeDraft: null, isLivePlayerOpen: false });
  },

  enrollInProgram: async (programId) => {
    const state = get();
    const existing = state.enrollments.find((e) => e.programId === programId);
    if (existing) {
      return {
        ok: false,
        message: 'You are already enrolled in this program.',
      };
    }
    const program = state.programs.find((p) => p.id === programId);
    if (!program) {
      return { ok: false, message: 'Program not found.' };
    }

    const repo = getDataProvider();
    const today = toLocalDateKey();
    const nowIso = new Date().toISOString();

    const enrollment: ProgramEnrollment = {
      id: createId('enroll'),
      programId,
      status: 'active',
      enrolledAt: nowIso,
      startDate: today,
      completedSessionIds: [],
      updatedAt: nowIso,
    };
    await repo.programs.saveEnrollment(enrollment);

    // Schedule upcoming sessions (first 2 weeks to keep calendar clean & actionable)
    const scheduleBatch: ScheduleEvent[] = program.sessions.slice(0, 8).map((sess) => ({
      id: createId('sched'),
      date: addDaysToDateKey(today, (sess.weekNumber - 1) * 7 + sess.dayOffset),
      timeOfDay: '08:00',
      title: sess.title,
      type: 'program_session',
      workoutTemplateId: sess.workoutTemplateId,
      programId: program.id,
      programSessionId: sess.id,
      durationMinutes: program.estimatedSessionMinutes,
      status: 'scheduled',
      recurrence: 'none',
      notes: `${program.title} · ${sess.focus}`,
      createdAt: nowIso,
    }));
    await repo.schedule.saveEventsBatch(scheduleBatch);

    await repo.notifications.saveNotification({
      id: createId('notif'),
      title: `Enrolled in ${program.title}`,
      message: `${scheduleBatch.length} initial sessions added to your Training Schedule.`,
      category: 'program',
      read: false,
      createdAt: nowIso,
      actionRoute: 'schedule',
    });

    await state.refreshAll();
    get().pushToast(`Enrolled in ${program.title}`, 'success');
    return { ok: true, message: 'Enrolled successfully.' };
  },

  setEnrollmentStatus: async (enrollmentId, status) => {
    const repo = getDataProvider();
    const enr = get().enrollments.find((e) => e.id === enrollmentId);
    if (!enr) return;
    await repo.programs.saveEnrollment({
      ...enr,
      status,
      updatedAt: new Date().toISOString(),
    });
    const enrollments = await repo.programs.listEnrollments();
    set({ enrollments });
    get().pushToast(
      status === 'paused' ? 'Program paused' : 'Program resumed',
      'info',
    );
  },

  leaveProgram: async (enrollmentId) => {
    const repo = getDataProvider();
    const enr = get().enrollments.find((e) => e.id === enrollmentId);
    if (!enr) return;
    await repo.programs.deleteEnrollment(enrollmentId);
    // Clean up future uncompleted scheduled events for this program
    const futureEvents = get().scheduleEvents.filter(
      (ev) => ev.programId === enr.programId && ev.status === 'scheduled',
    );
    for (const ev of futureEvents) {
      await repo.schedule.deleteEvent(ev.id);
    }
    await get().refreshAll();
    get().pushToast('Left program and cleared future uncompleted sessions', 'info');
  },

  saveActivity: async (record) => {
    const repo = getDataProvider();
    await repo.activities.saveActivity(record);
    const activities = await repo.activities.listActivities();
    set({ activities });
    get().pushToast('Activity logged', 'success');
  },

  deleteActivity: async (id) => {
    const repo = getDataProvider();
    await repo.activities.deleteActivity(id);
    const activities = await repo.activities.listActivities();
    set({ activities });
    get().pushToast('Activity removed', 'info');
  },

  saveGoal: async (goal) => {
    const repo = getDataProvider();
    await repo.goals.saveGoal(goal);
    const goals = await repo.goals.listGoals();
    set({ goals });
    get().pushToast('Goal saved', 'success');
  },

  deleteGoal: async (id) => {
    const repo = getDataProvider();
    await repo.goals.deleteGoal(id);
    const goals = await repo.goals.listGoals();
    set({ goals });
    get().pushToast('Goal removed', 'info');
  },

  saveScheduleEvent: async (event) => {
    const repo = getDataProvider();
    await repo.schedule.saveEvent(event);
    const scheduleEvents = await repo.schedule.listEvents();
    set({ scheduleEvents });
    get().pushToast('Schedule updated', 'success');
  },

  deleteScheduleEvent: async (id) => {
    const repo = getDataProvider();
    await repo.schedule.deleteEvent(id);
    const scheduleEvents = await repo.schedule.listEvents();
    set({ scheduleEvents });
    get().pushToast('Session removed from schedule', 'info');
  },

  saveNutritionEntry: async (entry) => {
    const repo = getDataProvider();
    await repo.nutrition.saveNutritionEntry(entry);
    const nutritionEntries = await repo.nutrition.listNutritionEntries();
    set({ nutritionEntries });
    get().pushToast('Meal logged', 'success');
  },

  deleteNutritionEntry: async (id) => {
    const repo = getDataProvider();
    await repo.nutrition.deleteNutritionEntry(id);
    const nutritionEntries = await repo.nutrition.listNutritionEntries();
    set({ nutritionEntries });
  },

  saveWellnessEntry: async (entry) => {
    const repo = getDataProvider();
    await repo.nutrition.saveWellnessEntry(entry);
    const wellnessEntries = await repo.nutrition.listWellnessEntries();
    set({ wellnessEntries });
    get().pushToast('Wellness log updated', 'success');
  },

  addWaterMl: async (date, deltaMl) => {
    const state = get();
    const existing = state.wellnessEntries.find((w) => w.date === date);
    const currentMl = existing?.waterMl ?? 0;
    const nextMl = Math.max(0, currentMl + deltaMl);
    const updated: WellnessEntry = {
      id: existing?.id ?? `well-${date}`,
      date,
      waterMl: nextMl,
      sleepHours: existing?.sleepHours,
      recoveryNote: existing?.recoveryNote ?? '',
      energyRating: existing?.energyRating,
      updatedAt: new Date().toISOString(),
    };
    await getDataProvider().nutrition.saveWellnessEntry(updated);
    const wellnessEntries = await getDataProvider().nutrition.listWellnessEntries();
    set({ wellnessEntries });
  },

  updateProfile: async (profile) => {
    const repo = getDataProvider();
    const saved = await repo.profile.saveProfile({
      ...profile,
      updatedAt: new Date().toISOString(),
    });
    applyThemeToDom(saved.theme);
    set({ profile: saved });
    get().pushToast('Profile preferences saved', 'success');
  },

  toggleTheme: async () => {
    const profile = get().profile;
    if (!profile) return;
    const nextTheme = profile.theme === 'dark' ? 'light' : 'dark';
    await get().updateProfile({ ...profile, theme: nextTheme });
  },

  markNotificationRead: async (id) => {
    const repo = getDataProvider();
    await repo.notifications.markRead(id);
    const notifications = await repo.notifications.listNotifications();
    set({ notifications });
  },

  markAllNotificationsRead: async () => {
    const repo = getDataProvider();
    await repo.notifications.markAllRead();
    const notifications = await repo.notifications.listNotifications();
    set({ notifications });
  },

  resetDemoData: async () => {
    const repo = getDataProvider();
    await repo.resetDemoData();
    await get().refreshAll();
    get().pushToast('Demo data restored to defaults', 'info');
  },

  clearAllUserData: async () => {
    const repo = getDataProvider();
    await repo.clearAllUserData();
    await get().refreshAll();
    get().pushToast('All local fitness records cleared', 'warning');
  },
}));
