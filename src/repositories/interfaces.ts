import type {
  ActiveWorkoutDraft,
  ActivityRecord,
  AppNotification,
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

export interface ExerciseRepository {
  listExercises(): Promise<Exercise[]>;
  getFavoriteIds(): Promise<string[]>;
  toggleFavorite(exerciseId: string): Promise<string[]>;
}

export interface WorkoutRepository {
  listTemplates(): Promise<WorkoutTemplate[]>;
  saveCustomTemplate(template: WorkoutTemplate): Promise<WorkoutTemplate>;
  deleteCustomTemplate(id: string): Promise<void>;
  listSessionLogs(): Promise<WorkoutSessionLog[]>;
  saveSessionLog(log: WorkoutSessionLog): Promise<WorkoutSessionLog>;
  getActiveDraft(): Promise<ActiveWorkoutDraft | null>;
  saveActiveDraft(draft: ActiveWorkoutDraft | null): Promise<void>;
}

export interface ProgramRepository {
  listPrograms(): Promise<WorkoutProgram[]>;
  listEnrollments(): Promise<ProgramEnrollment[]>;
  saveEnrollment(enrollment: ProgramEnrollment): Promise<ProgramEnrollment>;
  deleteEnrollment(enrollmentId: string): Promise<void>;
}

export interface ActivityRepository {
  listActivities(): Promise<ActivityRecord[]>;
  saveActivity(record: ActivityRecord): Promise<ActivityRecord>;
  deleteActivity(id: string): Promise<void>;
}

export interface GoalRepository {
  listGoals(): Promise<FitnessGoal[]>;
  saveGoal(goal: FitnessGoal): Promise<FitnessGoal>;
  deleteGoal(id: string): Promise<void>;
}

export interface ScheduleRepository {
  listEvents(): Promise<ScheduleEvent[]>;
  saveEvent(event: ScheduleEvent): Promise<ScheduleEvent>;
  saveEventsBatch(events: ScheduleEvent[]): Promise<ScheduleEvent[]>;
  deleteEvent(id: string): Promise<void>;
}

export interface NutritionRepository {
  listNutritionEntries(): Promise<NutritionEntry[]>;
  saveNutritionEntry(entry: NutritionEntry): Promise<NutritionEntry>;
  deleteNutritionEntry(id: string): Promise<void>;
  listWellnessEntries(): Promise<WellnessEntry[]>;
  saveWellnessEntry(entry: WellnessEntry): Promise<WellnessEntry>;
}

export interface ProfileRepository {
  getProfile(): Promise<UserProfile>;
  saveProfile(profile: UserProfile): Promise<UserProfile>;
}

export interface NotificationRepository {
  listNotifications(): Promise<AppNotification[]>;
  saveNotification(notification: AppNotification): Promise<AppNotification>;
  markAllRead(): Promise<void>;
  markRead(id: string): Promise<void>;
}

export interface DataRepositoryContainer {
  mode: 'local' | 'supabase';
  exercises: ExerciseRepository;
  workouts: WorkoutRepository;
  programs: ProgramRepository;
  activities: ActivityRepository;
  goals: GoalRepository;
  schedule: ScheduleRepository;
  nutrition: NutritionRepository;
  profile: ProfileRepository;
  notifications: NotificationRepository;
  ensureSeeded(): Promise<void>;
  resetDemoData(): Promise<void>;
  clearAllUserData(): Promise<void>;
}
