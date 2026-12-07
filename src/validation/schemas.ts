import { z } from 'zod';

export const activityFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Activity title must be at least 2 characters')
    .max(80, 'Title cannot exceed 80 characters'),
  category: z.enum([
    'Workout',
    'Walking',
    'Running',
    'Cycling',
    'Swimming',
    'Mobility',
    'Other',
  ]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  durationMinutes: z.coerce
    .number()
    .int('Duration must be a whole number')
    .min(1, 'Duration must be at least 1 minute')
    .max(720, 'Duration cannot exceed 12 hours'),
  distanceValue: z.coerce
    .number()
    .min(0, 'Distance cannot be negative')
    .max(500, 'Distance seems too high')
    .optional(),
  steps: z.coerce
    .number()
    .int('Steps must be a whole number')
    .min(0, 'Steps cannot be negative')
    .max(150000, 'Steps value exceeds daily limit')
    .optional(),
  notes: z.string().trim().max(400, 'Notes cannot exceed 400 characters').default(''),
});

export type ActivityFormValues = z.infer<typeof activityFormSchema>;

export const goalFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Goal title must be at least 3 characters')
    .max(90, 'Goal title is too long'),
  description: z.string().trim().max(240, 'Description is too long').default(''),
  metricType: z.enum([
    'workouts_per_week',
    'total_sessions',
    'distance_km',
    'active_minutes',
    'consistency_days',
  ]),
  targetValue: z.coerce
    .number()
    .min(1, 'Target must be at least 1')
    .max(10000, 'Target is too large'),
  period: z.enum(['daily', 'weekly', 'monthly', 'custom']),
});

export type GoalFormValues = z.infer<typeof goalFormSchema>;

export const scheduleFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Session title is required')
    .max(80, 'Title is too long'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Valid date is required'),
  timeOfDay: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be HH:MM (24h)'),
  type: z.enum(['workout', 'program_session', 'rest_day', 'custom']),
  workoutTemplateId: z.string().optional(),
  durationMinutes: z.coerce.number().int().min(5).max(360),
  recurrence: z.enum(['none', 'weekly']),
  notes: z.string().trim().max(240).default(''),
});

export type ScheduleFormValues = z.infer<typeof scheduleFormSchema>;

export const nutritionFormSchema = z.object({
  foodName: z
    .string()
    .trim()
    .min(2, 'Food or meal name is required')
    .max(100, 'Name is too long'),
  mealCategory: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Snack']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  calories: z.coerce.number().min(0).max(5000).optional(),
  proteinG: z.coerce.number().min(0).max(400).optional(),
  carbsG: z.coerce.number().min(0).max(600).optional(),
  fatG: z.coerce.number().min(0).max(300).optional(),
  notes: z.string().trim().max(240).default(''),
});

export type NutritionFormValues = z.infer<typeof nutritionFormSchema>;

export const customWorkoutSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Workout name must be at least 3 characters')
    .max(80, 'Workout name is too long'),
  description: z.string().trim().max(300, 'Description is too long').default(''),
  category: z.enum([
    'Beginner Fitness',
    'Strength Training',
    'Muscle Building',
    'Weight Management',
    'Cardio',
    'Endurance',
    'Flexibility',
    'Mobility',
    'Yoga',
    'Pilates',
    'Core Training',
    'Functional Fitness',
    'Home Workouts',
    'Gym Workouts',
    'Low-Impact Training',
    'Recovery & Stretching',
  ]),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
});

export const profileFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Display name must be at least 2 characters')
    .max(50, 'Display name is too long'),
  fitnessLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  trainingGoalsSummary: z.string().trim().max(240).default(''),
  preferredDurationMinutes: z.coerce.number().int().min(10).max(180),
  dailyMoveMinutesTarget: z.coerce.number().int().min(10).max(240),
  dailyExerciseMinutesTarget: z.coerce.number().int().min(10).max(180),
  weeklyWorkoutsTarget: z.coerce.number().int().min(1).max(14),
  dailyWaterTargetMl: z.coerce.number().int().min(500).max(6000),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
