export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Quadriceps'
  | 'Hamstrings'
  | 'Glutes'
  | 'Calves'
  | 'Core'
  | 'Full Body'
  | 'Cardio'
  | 'Mobility'
  | 'Stretching';

export type ExerciseType =
  | 'Strength'
  | 'Cardio'
  | 'Mobility'
  | 'Flexibility'
  | 'Core'
  | 'Plyometric';

export type MovementPattern =
  | 'Push'
  | 'Pull'
  | 'Squat'
  | 'Hinge'
  | 'Lunge'
  | 'Carry & Brace'
  | 'Locomotion'
  | 'Rotation & Mobility';

export type EquipmentType =
  | 'Bodyweight'
  | 'Dumbbells'
  | 'Barbell'
  | 'Kettlebell'
  | 'Resistance Bands'
  | 'Pull-Up Bar'
  | 'Cable Machine'
  | 'Yoga Mat'
  | 'Jump Rope'
  | 'Cardio Machine';

export type ProgramCategory =
  | 'Beginner Fitness'
  | 'Strength Training'
  | 'Muscle Building'
  | 'Weight Management'
  | 'Cardio'
  | 'Endurance'
  | 'Flexibility'
  | 'Mobility'
  | 'Yoga'
  | 'Pilates'
  | 'Core Training'
  | 'Functional Fitness'
  | 'Home Workouts'
  | 'Gym Workouts'
  | 'Low-Impact Training'
  | 'Recovery & Stretching';

export type ActivityCategory =
  | 'Workout'
  | 'Walking'
  | 'Running'
  | 'Cycling'
  | 'Swimming'
  | 'Mobility'
  | 'Other';

export type IllustrationKey =
  | 'push'
  | 'pull'
  | 'squat'
  | 'hinge'
  | 'lunge'
  | 'core'
  | 'cardio'
  | 'mobility'
  | 'stretch'
  | 'upper-isolation';

export interface Exercise {
  id: string;
  name: string;
  description: string;
  instructions: string[];
  category: MuscleGroup;
  exerciseType: ExerciseType;
  movementPattern: MovementPattern;
  trainingGoal: string;
  targetMuscles: string[];
  secondaryMuscles: string[];
  equipment: EquipmentType[];
  difficulty: DifficultyLevel;
  safetyConsiderations: string[];
  commonMistakes: string[];
  suggestedSets: number;
  suggestedReps?: string;
  suggestedDurationSec?: number;
  isTimed: boolean;
  illustration: IllustrationKey;
}

export interface WorkoutExerciseItem {
  id: string;
  exerciseId: string;
  sets: number;
  reps?: number;
  weightKg?: number;
  durationSec?: number;
  restSec: number;
  notes?: string;
}

export interface WorkoutTemplate {
  id: string;
  title: string;
  description: string;
  category: ProgramCategory;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  equipment: EquipmentType[];
  targetMuscles: MuscleGroup[];
  exercises: WorkoutExerciseItem[];
  isCustom: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProgramSessionSpec {
  id: string;
  weekNumber: number;
  dayOffset: number; // 0..6 within week
  title: string;
  focus: string;
  workoutTemplateId: string;
}

export interface WorkoutProgram {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  objective: string;
  category: ProgramCategory;
  difficulty: DifficultyLevel;
  durationWeeks: number;
  sessionsPerWeek: number;
  estimatedSessionMinutes: number;
  equipment: EquipmentType[];
  targetMuscles: MuscleGroup[];
  coverTone: 'ember' | 'slate' | 'emerald' | 'cobalt' | 'amber' | 'stone';
  sessions: ProgramSessionSpec[];
  isChallenge?: boolean;
  disclaimerNote: string;
}

export interface ProgramEnrollment {
  id: string;
  programId: string;
  status: 'active' | 'paused' | 'completed';
  enrolledAt: string;
  startDate: string; // YYYY-MM-DD local
  completedSessionIds: string[];
  updatedAt: string;
}

export interface ExerciseSetLog {
  setNumber: number;
  completed: boolean;
  reps?: number;
  weightKg?: number;
  durationSec?: number;
}

export interface CompletedExerciseLog {
  exerciseId: string;
  exerciseName: string;
  sets: ExerciseSetLog[];
  skipped: boolean;
}

export interface WorkoutSessionLog {
  id: string;
  workoutTemplateId: string;
  workoutTitle: string;
  category: ProgramCategory;
  programId?: string;
  programSessionId?: string;
  startedAt: string;
  completedAt: string;
  durationSec: number;
  exercises: CompletedExerciseLog[];
  totalSetsCompleted: number;
  totalRepsCompleted: number;
  totalVolumeKg: number;
  notes: string;
  completionStatus: 'completed' | 'partial';
  isDemoData: boolean;
}

export interface ActiveWorkoutDraft {
  id: string;
  workoutTemplateId: string;
  workoutTitle: string;
  programId?: string;
  programSessionId?: string;
  startedAtEpochMs: number;
  accumulatedElapsedMs: number;
  isPaused: boolean;
  lastResumedEpochMs: number | null;
  currentExerciseIndex: number;
  currentSetIndex: number;
  restRemainingSec: number;
  isResting: boolean;
  logs: CompletedExerciseLog[];
  notes: string;
}

export interface ActivityRecord {
  id: string;
  date: string; // YYYY-MM-DD local
  category: ActivityCategory;
  title: string;
  durationMinutes: number;
  distanceKm?: number;
  steps?: number;
  notes: string;
  source: 'manual' | 'workout_session' | 'imported';
  sourceDevice?: string;
  isDemoData: boolean;
  createdAt: string;
}

export type GoalMetricType =
  | 'workouts_per_week'
  | 'total_sessions'
  | 'distance_km'
  | 'active_minutes'
  | 'consistency_days';

export type GoalPeriod = 'daily' | 'weekly' | 'monthly' | 'custom';

export interface FitnessGoal {
  id: string;
  title: string;
  description: string;
  metricType: GoalMetricType;
  targetValue: number;
  unit: string;
  period: GoalPeriod;
  startDate: string; // YYYY-MM-DD
  endDate?: string;
  status: 'active' | 'paused' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleEvent {
  id: string;
  date: string; // YYYY-MM-DD
  timeOfDay: string; // HH:mm local
  title: string;
  type: 'workout' | 'program_session' | 'rest_day' | 'custom';
  workoutTemplateId?: string;
  programId?: string;
  programSessionId?: string;
  durationMinutes: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  recurrence: 'none' | 'weekly';
  notes?: string;
  createdAt: string;
}

export type MealCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface NutritionEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealCategory: MealCategory;
  foodName: string;
  calories?: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
  notes?: string;
  isSampleData: boolean;
  createdAt: string;
}

export interface WellnessEntry {
  id: string;
  date: string; // YYYY-MM-DD
  waterMl: number;
  sleepHours?: number;
  recoveryNote: string;
  energyRating?: 1 | 2 | 3 | 4 | 5;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  fitnessLevel: DifficultyLevel;
  interests: ProgramCategory[];
  preferredWorkoutTypes: ProgramCategory[];
  trainingGoalsSummary: string;
  preferredTrainingDays: number[]; // 0=Sun..6=Sat
  availableEquipment: EquipmentType[];
  preferredDurationMinutes: number;
  unitSystem: 'metric' | 'imperial';
  theme: 'light' | 'dark';
  dailyMoveMinutesTarget: number;
  dailyExerciseMinutesTarget: number;
  weeklyWorkoutsTarget: number;
  dailyWaterTargetMl: number;
  notifications: {
    inAppReminders: boolean;
    workoutReminders: boolean;
    goalMilestones: boolean;
    browserNotificationsEnabled: boolean;
  };
  privacy: {
    localOnlyMode: boolean;
    analyticsOptIn: boolean;
  };
  updatedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  criteria: string;
  unlocked: boolean;
  unlockedAt?: string;
  progressCurrent: number;
  progressTarget: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: 'reminder' | 'milestone' | 'program' | 'system';
  read: boolean;
  createdAt: string;
  actionRoute?: AppRoute;
}

export type AppRoute =
  | 'home'
  | 'discover'
  | 'workouts'
  | 'exercises'
  | 'activity'
  | 'progress'
  | 'schedule'
  | 'profile';
