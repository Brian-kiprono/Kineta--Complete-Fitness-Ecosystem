import { EXERCISES_CATALOG } from '../../data/exercises';
import { PROGRAMS_CATALOG } from '../../data/programs';
import { CURATED_WORKOUTS } from '../../data/workouts';
import type {
  ActiveWorkoutDraft,
  ActivityRecord,
  AppNotification,
  FitnessGoal,
  NutritionEntry,
  ProgramEnrollment,
  ScheduleEvent,
  UserProfile,
  WellnessEntry,
  WorkoutSessionLog,
  WorkoutTemplate,
} from '../../types/domain';
import type { DataRepositoryContainer } from '../interfaces';
import { LocalDataRepositoryContainer } from '../local/LocalRepositories';
import { getSupabaseClient } from './supabaseClient';

/**
 * Supabase-ready remote repository container.
 * Uses the authenticated user's session (enforced via PostgreSQL RLS policies).
 * Falls back gracefully to local catalog/offline cache if a remote query fails
 * or if the user has not yet signed into a Supabase account.
 */
export class SupabaseDataRepositoryContainer implements DataRepositoryContainer {
  mode = 'supabase' as const;
  private localFallback = new LocalDataRepositoryContainer();

  private async getUserIdOrNull(): Promise<string | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data } = await client.auth.getUser();
    return data.user?.id ?? null;
  }

  exercises = {
    listExercises: async () => EXERCISES_CATALOG,
    getFavoriteIds: async () => this.localFallback.exercises.getFavoriteIds(),
    toggleFavorite: async (exerciseId: string) =>
      this.localFallback.exercises.toggleFavorite(exerciseId),
  };

  workouts = {
    listTemplates: async (): Promise<WorkoutTemplate[]> => {
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (!client || !userId) return this.localFallback.workouts.listTemplates();

      const { data, error } = await client
        .from('workout_templates')
        .select('*')
        .eq('user_id', userId);
      if (error || !data) return this.localFallback.workouts.listTemplates();
      return [...(data as WorkoutTemplate[]), ...CURATED_WORKOUTS];
    },
    saveCustomTemplate: async (template: WorkoutTemplate): Promise<WorkoutTemplate> => {
      await this.localFallback.workouts.saveCustomTemplate(template);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('workout_templates').upsert({ ...template, user_id: userId });
      }
      return template;
    },
    deleteCustomTemplate: async (id: string) => {
      await this.localFallback.workouts.deleteCustomTemplate(id);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('workout_templates').delete().eq('id', id).eq('user_id', userId);
      }
    },
    listSessionLogs: async (): Promise<WorkoutSessionLog[]> => {
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (!client || !userId) return this.localFallback.workouts.listSessionLogs();

      const { data, error } = await client
        .from('workout_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('completed_at', { ascending: false });
      if (error || !data) return this.localFallback.workouts.listSessionLogs();
      return data as unknown as WorkoutSessionLog[];
    },
    saveSessionLog: async (log: WorkoutSessionLog): Promise<WorkoutSessionLog> => {
      await this.localFallback.workouts.saveSessionLog(log);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('workout_sessions').upsert({ ...log, user_id: userId });
      }
      return log;
    },
    getActiveDraft: async (): Promise<ActiveWorkoutDraft | null> =>
      this.localFallback.workouts.getActiveDraft(),
    saveActiveDraft: async (draft: ActiveWorkoutDraft | null) =>
      this.localFallback.workouts.saveActiveDraft(draft),
  };

  programs = {
    listPrograms: async () => PROGRAMS_CATALOG,
    listEnrollments: async (): Promise<ProgramEnrollment[]> =>
      this.localFallback.programs.listEnrollments(),
    saveEnrollment: async (enrollment: ProgramEnrollment) => {
      await this.localFallback.programs.saveEnrollment(enrollment);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('program_enrollments').upsert({ ...enrollment, user_id: userId });
      }
      return enrollment;
    },
    deleteEnrollment: async (enrollmentId: string) => {
      await this.localFallback.programs.deleteEnrollment(enrollmentId);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client
          .from('program_enrollments')
          .delete()
          .eq('id', enrollmentId)
          .eq('user_id', userId);
      }
    },
  };

  activities = {
    listActivities: async (): Promise<ActivityRecord[]> =>
      this.localFallback.activities.listActivities(),
    saveActivity: async (record: ActivityRecord) => {
      await this.localFallback.activities.saveActivity(record);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('activity_records').upsert({ ...record, user_id: userId });
      }
      return record;
    },
    deleteActivity: async (id: string) => {
      await this.localFallback.activities.deleteActivity(id);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('activity_records').delete().eq('id', id).eq('user_id', userId);
      }
    },
  };

  goals = {
    listGoals: async (): Promise<FitnessGoal[]> => this.localFallback.goals.listGoals(),
    saveGoal: async (goal: FitnessGoal) => {
      await this.localFallback.goals.saveGoal(goal);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('fitness_goals').upsert({ ...goal, user_id: userId });
      }
      return goal;
    },
    deleteGoal: async (id: string) => {
      await this.localFallback.goals.deleteGoal(id);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('fitness_goals').delete().eq('id', id).eq('user_id', userId);
      }
    },
  };

  schedule = {
    listEvents: async (): Promise<ScheduleEvent[]> =>
      this.localFallback.schedule.listEvents(),
    saveEvent: async (event: ScheduleEvent) => {
      await this.localFallback.schedule.saveEvent(event);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('training_schedule').upsert({ ...event, user_id: userId });
      }
      return event;
    },
    saveEventsBatch: async (events: ScheduleEvent[]) => {
      await this.localFallback.schedule.saveEventsBatch(events);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client
          .from('training_schedule')
          .upsert(events.map((ev) => ({ ...ev, user_id: userId })));
      }
      return events;
    },
    deleteEvent: async (id: string) => {
      await this.localFallback.schedule.deleteEvent(id);
      const client = getSupabaseClient();
      const userId = await this.getUserIdOrNull();
      if (client && userId) {
        await client.from('training_schedule').delete().eq('id', id).eq('user_id', userId);
      }
    },
  };

  nutrition = {
    listNutritionEntries: async (): Promise<NutritionEntry[]> =>
      this.localFallback.nutrition.listNutritionEntries(),
    saveNutritionEntry: async (entry: NutritionEntry) =>
      this.localFallback.nutrition.saveNutritionEntry(entry),
    deleteNutritionEntry: async (id: string) =>
      this.localFallback.nutrition.deleteNutritionEntry(id),
    listWellnessEntries: async (): Promise<WellnessEntry[]> =>
      this.localFallback.nutrition.listWellnessEntries(),
    saveWellnessEntry: async (entry: WellnessEntry) =>
      this.localFallback.nutrition.saveWellnessEntry(entry),
  };

  profile = {
    getProfile: async (): Promise<UserProfile> => this.localFallback.profile.getProfile(),
    saveProfile: async (profile: UserProfile) =>
      this.localFallback.profile.saveProfile(profile),
  };

  notifications = {
    listNotifications: async (): Promise<AppNotification[]> =>
      this.localFallback.notifications.listNotifications(),
    saveNotification: async (notification: AppNotification) =>
      this.localFallback.notifications.saveNotification(notification),
    markAllRead: async () => this.localFallback.notifications.markAllRead(),
    markRead: async (id: string) => this.localFallback.notifications.markRead(id),
  };

  async ensureSeeded(): Promise<void> {
    await this.localFallback.ensureSeeded();
  }

  async resetDemoData(): Promise<void> {
    await this.localFallback.resetDemoData();
  }

  async clearAllUserData(): Promise<void> {
    await this.localFallback.clearAllUserData();
  }
}
