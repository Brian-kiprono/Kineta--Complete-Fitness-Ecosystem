import { EXERCISES_CATALOG } from '../../data/exercises';
import { PROGRAMS_CATALOG } from '../../data/programs';
import {
  createDemoActivities,
  createDemoEnrollments,
  createDemoGoals,
  createDemoNotifications,
  createDemoNutrition,
  createDemoProfile,
  createDemoSchedule,
  createDemoSessionLogs,
  createDemoWellness,
} from '../../data/seed';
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
import type {
  ActivityRepository,
  DataRepositoryContainer,
  ExerciseRepository,
  GoalRepository,
  NotificationRepository,
  NutritionRepository,
  ProfileRepository,
  ProgramRepository,
  ScheduleRepository,
  WorkoutRepository,
} from '../interfaces';
import { idbClearAll, idbDelete, idbGet, idbGetAll, idbPut } from './db';

const ACTIVE_DRAFT_KEY = 'current-active-workout';
const SEEDED_META_KEY = 'seeded-v1';

class LocalExerciseRepository implements ExerciseRepository {
  async listExercises() {
    return EXERCISES_CATALOG;
  }

  async getFavoriteIds(): Promise<string[]> {
    const items = await idbGetAll('favorites');
    return items.map((item) => item.id);
  }

  async toggleFavorite(exerciseId: string): Promise<string[]> {
    const existing = await idbGet('favorites', exerciseId);
    if (existing) {
      await idbDelete('favorites', exerciseId);
    } else {
      await idbPut('favorites', { id: exerciseId });
    }
    return this.getFavoriteIds();
  }
}

class LocalWorkoutRepository implements WorkoutRepository {
  async listTemplates(): Promise<WorkoutTemplate[]> {
    const custom = await idbGetAll('customWorkouts');
    return [...custom, ...CURATED_WORKOUTS];
  }

  async saveCustomTemplate(template: WorkoutTemplate): Promise<WorkoutTemplate> {
    await idbPut('customWorkouts', template);
    return template;
  }

  async deleteCustomTemplate(id: string): Promise<void> {
    await idbDelete('customWorkouts', id);
  }

  async listSessionLogs(): Promise<WorkoutSessionLog[]> {
    const logs = await idbGetAll('sessionLogs');
    return logs.sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  }

  async saveSessionLog(log: WorkoutSessionLog): Promise<WorkoutSessionLog> {
    await idbPut('sessionLogs', log);
    return log;
  }

  async getActiveDraft(): Promise<ActiveWorkoutDraft | null> {
    const draft = await idbGet('activeDraft', ACTIVE_DRAFT_KEY);
    return draft ?? null;
  }

  async saveActiveDraft(draft: ActiveWorkoutDraft | null): Promise<void> {
    if (!draft) {
      await idbDelete('activeDraft', ACTIVE_DRAFT_KEY);
      return;
    }
    await idbPut('activeDraft', { ...draft, id: ACTIVE_DRAFT_KEY });
  }
}

class LocalProgramRepository implements ProgramRepository {
  async listPrograms() {
    return PROGRAMS_CATALOG;
  }

  async listEnrollments(): Promise<ProgramEnrollment[]> {
    return idbGetAll('enrollments');
  }

  async saveEnrollment(enrollment: ProgramEnrollment): Promise<ProgramEnrollment> {
    await idbPut('enrollments', enrollment);
    return enrollment;
  }

  async deleteEnrollment(enrollmentId: string): Promise<void> {
    await idbDelete('enrollments', enrollmentId);
  }
}

class LocalActivityRepository implements ActivityRepository {
  async listActivities(): Promise<ActivityRecord[]> {
    const items = await idbGetAll('activities');
    return items.sort((a, b) => b.date.localeCompare(a.date));
  }

  async saveActivity(record: ActivityRecord): Promise<ActivityRecord> {
    await idbPut('activities', record);
    return record;
  }

  async deleteActivity(id: string): Promise<void> {
    await idbDelete('activities', id);
  }
}

class LocalGoalRepository implements GoalRepository {
  async listGoals(): Promise<FitnessGoal[]> {
    return idbGetAll('goals');
  }

  async saveGoal(goal: FitnessGoal): Promise<FitnessGoal> {
    await idbPut('goals', goal);
    return goal;
  }

  async deleteGoal(id: string): Promise<void> {
    await idbDelete('goals', id);
  }
}

class LocalScheduleRepository implements ScheduleRepository {
  async listEvents(): Promise<ScheduleEvent[]> {
    const items = await idbGetAll('scheduleEvents');
    return items.sort((a, b) => `${a.date}T${a.timeOfDay}`.localeCompare(`${b.date}T${b.timeOfDay}`));
  }

  async saveEvent(event: ScheduleEvent): Promise<ScheduleEvent> {
    await idbPut('scheduleEvents', event);
    return event;
  }

  async saveEventsBatch(events: ScheduleEvent[]): Promise<ScheduleEvent[]> {
    for (const ev of events) {
      await idbPut('scheduleEvents', ev);
    }
    return events;
  }

  async deleteEvent(id: string): Promise<void> {
    await idbDelete('scheduleEvents', id);
  }
}

class LocalNutritionRepository implements NutritionRepository {
  async listNutritionEntries(): Promise<NutritionEntry[]> {
    const items = await idbGetAll('nutritionEntries');
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveNutritionEntry(entry: NutritionEntry): Promise<NutritionEntry> {
    await idbPut('nutritionEntries', entry);
    return entry;
  }

  async deleteNutritionEntry(id: string): Promise<void> {
    await idbDelete('nutritionEntries', id);
  }

  async listWellnessEntries(): Promise<WellnessEntry[]> {
    return idbGetAll('wellnessEntries');
  }

  async saveWellnessEntry(entry: WellnessEntry): Promise<WellnessEntry> {
    await idbPut('wellnessEntries', entry);
    return entry;
  }
}

class LocalProfileRepository implements ProfileRepository {
  async getProfile(): Promise<UserProfile> {
    const all = await idbGetAll('profile');
    if (all.length > 0) {
      return all[0];
    }
    const fresh = createDemoProfile();
    await idbPut('profile', fresh);
    return fresh;
  }

  async saveProfile(profile: UserProfile): Promise<UserProfile> {
    await idbPut('profile', profile);
    return profile;
  }
}

class LocalNotificationRepository implements NotificationRepository {
  async listNotifications(): Promise<AppNotification[]> {
    const items = await idbGetAll('notifications');
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveNotification(notification: AppNotification): Promise<AppNotification> {
    await idbPut('notifications', notification);
    return notification;
  }

  async markAllRead(): Promise<void> {
    const all = await idbGetAll('notifications');
    for (const n of all) {
      if (!n.read) {
        await idbPut('notifications', { ...n, read: true });
      }
    }
  }

  async markRead(id: string): Promise<void> {
    const item = await idbGet('notifications', id);
    if (item) {
      await idbPut('notifications', { ...item, read: true });
    }
  }
}

export class LocalDataRepositoryContainer implements DataRepositoryContainer {
  mode = 'local' as const;
  exercises = new LocalExerciseRepository();
  workouts = new LocalWorkoutRepository();
  programs = new LocalProgramRepository();
  activities = new LocalActivityRepository();
  goals = new LocalGoalRepository();
  schedule = new LocalScheduleRepository();
  nutrition = new LocalNutritionRepository();
  profile = new LocalProfileRepository();
  notifications = new LocalNotificationRepository();

  async ensureSeeded(): Promise<void> {
    const seeded = await idbGet('meta', SEEDED_META_KEY);
    if (seeded) return;

    const existingProfiles = await idbGetAll('profile');
    if (existingProfiles.length === 0) {
      await this.seedDemoRecords();
    }
    await idbPut('meta', { key: SEEDED_META_KEY, value: new Date().toISOString() });
  }

  async resetDemoData(): Promise<void> {
    await idbClearAll();
    await this.seedDemoRecords();
    await idbPut('meta', { key: SEEDED_META_KEY, value: new Date().toISOString() });
  }

  async clearAllUserData(): Promise<void> {
    await idbClearAll();
    const freshProfile = createDemoProfile();
    freshProfile.displayName = 'Athlete';
    freshProfile.email = 'local@kineta.local';
    await idbPut('profile', freshProfile);
    await idbPut('meta', { key: SEEDED_META_KEY, value: new Date().toISOString() });
  }

  private async seedDemoRecords(): Promise<void> {
    await idbPut('profile', createDemoProfile());
    await idbPut('favorites', { id: 'ex-goblet-squat' });
    await idbPut('favorites', { id: 'ex-pushup' });
    await idbPut('favorites', { id: 'ex-90-90-hip' });

    for (const log of createDemoSessionLogs()) {
      await idbPut('sessionLogs', log);
    }
    for (const act of createDemoActivities()) {
      await idbPut('activities', act);
    }
    for (const enr of createDemoEnrollments()) {
      await idbPut('enrollments', enr);
    }
    for (const goal of createDemoGoals()) {
      await idbPut('goals', goal);
    }
    for (const ev of createDemoSchedule()) {
      await idbPut('scheduleEvents', ev);
    }
    for (const nut of createDemoNutrition()) {
      await idbPut('nutritionEntries', nut);
    }
    for (const well of createDemoWellness()) {
      await idbPut('wellnessEntries', well);
    }
    for (const notif of createDemoNotifications()) {
      await idbPut('notifications', notif);
    }
  }
}
