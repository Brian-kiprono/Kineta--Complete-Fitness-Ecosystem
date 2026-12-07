import { addDaysToDateKey, toLocalDateKey } from '../utils/date';
import type {
  ActivityRecord,
  AppNotification,
  FitnessGoal,
  NutritionEntry,
  ProgramEnrollment,
  ScheduleEvent,
  UserProfile,
  WellnessEntry,
  WorkoutSessionLog,
} from '../types/domain';

export function createDemoProfile(): UserProfile {
  return {
    id: 'demo-user-1',
    displayName: 'Alex Mercer',
    email: 'demo@kineta.local',
    fitnessLevel: 'Intermediate',
    interests: ['Strength Training', 'Mobility', 'Endurance', 'Core Training'],
    preferredWorkoutTypes: ['Strength Training', 'Home Workouts', 'Recovery & Stretching'],
    trainingGoalsSummary:
      'Build consistent 4x/week strength training while preserving hip and thoracic mobility.',
    preferredTrainingDays: [1, 3, 5, 6], // Mon, Wed, Fri, Sat
    availableEquipment: ['Bodyweight', 'Dumbbells', 'Kettlebell', 'Pull-Up Bar', 'Yoga Mat'],
    preferredDurationMinutes: 35,
    unitSystem: 'metric',
    theme: 'light',
    dailyMoveMinutesTarget: 45,
    dailyExerciseMinutesTarget: 30,
    weeklyWorkoutsTarget: 4,
    dailyWaterTargetMl: 2500,
    notifications: {
      inAppReminders: true,
      workoutReminders: true,
      goalMilestones: true,
      browserNotificationsEnabled: false,
    },
    privacy: {
      localOnlyMode: true,
      analyticsOptIn: false,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function createDemoSessionLogs(): WorkoutSessionLog[] {
  const today = toLocalDateKey();
  const daysAgo = (n: number) => `${addDaysToDateKey(today, -n)}T08:30:00.000Z`;

  return [
    {
      id: 'demo-log-1',
      workoutTemplateId: 'wk-foundation-full',
      workoutTitle: 'Full-Body Athletic Foundation',
      category: 'Beginner Fitness',
      startedAt: daysAgo(12),
      completedAt: daysAgo(12),
      durationSec: 1620,
      exercises: [
        {
          exerciseId: 'ex-goblet-squat',
          exerciseName: 'Goblet Squat',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, reps: 10, weightKg: 12 },
            { setNumber: 2, completed: true, reps: 10, weightKg: 12 },
            { setNumber: 3, completed: true, reps: 10, weightKg: 12 },
          ],
        },
        {
          exerciseId: 'ex-pushup',
          exerciseName: 'Tempo Push-Up',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, reps: 10 },
            { setNumber: 2, completed: true, reps: 10 },
            { setNumber: 3, completed: true, reps: 10 },
          ],
        },
      ],
      totalSetsCompleted: 6,
      totalRepsCompleted: 60,
      totalVolumeKg: 360,
      notes: 'Demo session: steady tempo on squats.',
      completionStatus: 'completed',
      isDemoData: true,
    },
    {
      id: 'demo-log-2',
      workoutTemplateId: 'wk-upper-strength',
      workoutTitle: 'Upper Body Push & Pull Strength',
      category: 'Strength Training',
      programId: 'prog-strength-dev',
      programSessionId: 'prog-strength-dev-w1-s1',
      startedAt: daysAgo(8),
      completedAt: daysAgo(8),
      durationSec: 2140,
      exercises: [
        {
          exerciseId: 'ex-db-bench',
          exerciseName: 'Dumbbell Floor Press',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, reps: 10, weightKg: 16 },
            { setNumber: 2, completed: true, reps: 10, weightKg: 16 },
            { setNumber: 3, completed: true, reps: 10, weightKg: 18 },
            { setNumber: 4, completed: true, reps: 9, weightKg: 18 },
          ],
        },
        {
          exerciseId: 'ex-pullup',
          exerciseName: 'Strict Pull-Up',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, reps: 6 },
            { setNumber: 2, completed: true, reps: 6 },
            { setNumber: 3, completed: true, reps: 5 },
          ],
        },
      ],
      totalSetsCompleted: 7,
      totalRepsCompleted: 56,
      totalVolumeKg: 662,
      notes: 'Demo session: progressed floor press to 18 kg on final two sets.',
      completionStatus: 'completed',
      isDemoData: true,
    },
    {
      id: 'demo-log-3',
      workoutTemplateId: 'wk-lower-power',
      workoutTitle: 'Lower Body Force & Hinge',
      category: 'Strength Training',
      programId: 'prog-strength-dev',
      programSessionId: 'prog-strength-dev-w1-s2',
      startedAt: daysAgo(5),
      completedAt: daysAgo(5),
      durationSec: 2040,
      exercises: [
        {
          exerciseId: 'ex-goblet-squat',
          exerciseName: 'Goblet Squat',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, reps: 10, weightKg: 18 },
            { setNumber: 2, completed: true, reps: 10, weightKg: 20 },
            { setNumber: 3, completed: true, reps: 10, weightKg: 20 },
          ],
        },
        {
          exerciseId: 'ex-rdl',
          exerciseName: 'Romanian Deadlift (RDL)',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, reps: 10, weightKg: 22 },
            { setNumber: 2, completed: true, reps: 10, weightKg: 24 },
            { setNumber: 3, completed: true, reps: 10, weightKg: 24 },
          ],
        },
      ],
      totalSetsCompleted: 6,
      totalRepsCompleted: 60,
      totalVolumeKg: 1280,
      notes: 'Demo session: strong hamstring engagement on RDL.',
      completionStatus: 'completed',
      isDemoData: true,
    },
    {
      id: 'demo-log-4',
      workoutTemplateId: 'wk-mobility-reset',
      workoutTitle: '20-Minute Mobility & Recovery Reset',
      category: 'Recovery & Stretching',
      startedAt: daysAgo(2),
      completedAt: daysAgo(2),
      durationSec: 1120,
      exercises: [
        {
          exerciseId: 'ex-90-90-hip',
          exerciseName: '90/90 Hip Mobility Transitions',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, durationSec: 60 },
            { setNumber: 2, completed: true, durationSec: 60 },
          ],
        },
      ],
      totalSetsCompleted: 2,
      totalRepsCompleted: 0,
      totalVolumeKg: 0,
      notes: 'Demo session: hips felt looser after second round.',
      completionStatus: 'completed',
      isDemoData: true,
    },
    {
      id: 'demo-log-5',
      workoutTemplateId: 'wk-upper-strength',
      workoutTitle: 'Upper Body Push & Pull Strength',
      category: 'Strength Training',
      programId: 'prog-strength-dev',
      programSessionId: 'prog-strength-dev-w1-s3',
      startedAt: daysAgo(1),
      completedAt: daysAgo(1),
      durationSec: 2220,
      exercises: [
        {
          exerciseId: 'ex-db-bench',
          exerciseName: 'Dumbbell Floor Press',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, reps: 10, weightKg: 18 },
            { setNumber: 2, completed: true, reps: 10, weightKg: 18 },
            { setNumber: 3, completed: true, reps: 10, weightKg: 20 },
            { setNumber: 4, completed: true, reps: 10, weightKg: 20 },
          ],
        },
      ],
      totalSetsCompleted: 4,
      totalRepsCompleted: 40,
      totalVolumeKg: 760,
      notes: 'Demo session: hit 20 kg floor press for 10 reps.',
      completionStatus: 'completed',
      isDemoData: true,
    },
    {
      id: 'demo-log-6',
      workoutTemplateId: 'wk-mobility-reset',
      workoutTitle: 'Morning Mobility Primer',
      category: 'Mobility',
      startedAt: `${today}T06:45:00.000Z`,
      completedAt: `${today}T07:03:00.000Z`,
      durationSec: 1080,
      exercises: [
        {
          exerciseId: 'ex-90-90-hip',
          exerciseName: '90/90 Hip Mobility Transitions',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, durationSec: 60 },
            { setNumber: 2, completed: true, durationSec: 60 },
          ],
        },
        {
          exerciseId: 'ex-thoracic-open',
          exerciseName: 'Side-Lying Thoracic Open Book',
          skipped: false,
          sets: [
            { setNumber: 1, completed: true, durationSec: 50 },
            { setNumber: 2, completed: true, durationSec: 50 },
          ],
        },
      ],
      totalSetsCompleted: 4,
      totalRepsCompleted: 0,
      totalVolumeKg: 0,
      notes: 'Demo session: morning joint mobility warm-up.',
      completionStatus: 'completed',
      isDemoData: true,
    },
  ];
}

export function createDemoActivities(): ActivityRecord[] {
  const today = toLocalDateKey();
  return [
    {
      id: 'demo-act-1',
      date: addDaysToDateKey(today, -6),
      category: 'Running',
      title: 'Morning Tempo Run (Demo)',
      durationMinutes: 32,
      distanceKm: 5.4,
      steps: 6400,
      notes: 'Sample manual run log.',
      source: 'manual',
      isDemoData: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-act-2',
      date: addDaysToDateKey(today, -5),
      category: 'Workout',
      title: 'Lower Body Force & Hinge (Demo)',
      durationMinutes: 34,
      notes: 'Logged from demo workout session.',
      source: 'workout_session',
      isDemoData: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-act-3',
      date: addDaysToDateKey(today, -3),
      category: 'Walking',
      title: 'Evening Recovery Walk (Demo)',
      durationMinutes: 40,
      distanceKm: 3.3,
      steps: 4300,
      notes: 'Sample outdoor walk entry.',
      source: 'manual',
      isDemoData: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-act-4',
      date: addDaysToDateKey(today, -2),
      category: 'Mobility',
      title: '20-Minute Mobility & Recovery Reset (Demo)',
      durationMinutes: 19,
      notes: 'Logged from demo mobility session.',
      source: 'workout_session',
      isDemoData: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-act-5',
      date: addDaysToDateKey(today, -1),
      category: 'Workout',
      title: 'Upper Body Push & Pull Strength (Demo)',
      durationMinutes: 37,
      notes: 'Logged from demo strength session.',
      source: 'workout_session',
      isDemoData: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-act-6',
      date: today,
      category: 'Walking',
      title: 'Midday Brisk Walk (Demo)',
      durationMinutes: 25,
      distanceKm: 2.1,
      steps: 2850,
      notes: 'Sample manual activity recorded for today.',
      source: 'manual',
      isDemoData: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-act-7',
      date: today,
      category: 'Mobility',
      title: 'Morning Mobility Primer (Demo)',
      durationMinutes: 18,
      notes: 'Logged from demo morning mobility session.',
      source: 'workout_session',
      isDemoData: true,
      createdAt: new Date().toISOString(),
    },
  ];
}

export function createDemoEnrollments(): ProgramEnrollment[] {
  const today = toLocalDateKey();
  return [
    {
      id: 'enroll-demo-strength',
      programId: 'prog-strength-dev',
      status: 'active',
      enrolledAt: new Date().toISOString(),
      startDate: addDaysToDateKey(today, -9),
      completedSessionIds: [
        'prog-strength-dev-w1-s1',
        'prog-strength-dev-w1-s2',
        'prog-strength-dev-w1-s3',
      ],
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function createDemoGoals(): FitnessGoal[] {
  const today = toLocalDateKey();
  return [
    {
      id: 'goal-weekly-sessions',
      title: 'Complete 4 workouts this week',
      description: 'Maintain consistent strength and recovery training frequency.',
      metricType: 'workouts_per_week',
      targetValue: 4,
      unit: 'workouts',
      period: 'weekly',
      startDate: addDaysToDateKey(today, -6),
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'goal-weekly-minutes',
      title: 'Accumulate 150 active minutes weekly',
      description: 'Combine structured workouts, walking, and mobility sessions.',
      metricType: 'active_minutes',
      targetValue: 150,
      unit: 'min',
      period: 'weekly',
      startDate: addDaysToDateKey(today, -6),
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'goal-monthly-distance',
      title: 'Cover 35 km walking or running this month',
      description: 'Build aerobic base outside of strength days.',
      metricType: 'distance_km',
      targetValue: 35,
      unit: 'km',
      period: 'monthly',
      startDate: addDaysToDateKey(today, -14),
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function createDemoSchedule(): ScheduleEvent[] {
  const today = toLocalDateKey();
  return [
    {
      id: 'sched-1',
      date: addDaysToDateKey(today, -1),
      timeOfDay: '07:30',
      title: 'Upper Body Push & Pull Strength',
      type: 'program_session',
      workoutTemplateId: 'wk-upper-strength',
      programId: 'prog-strength-dev',
      programSessionId: 'prog-strength-dev-w1-s3',
      durationMinutes: 38,
      status: 'completed',
      recurrence: 'none',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sched-2',
      date: today,
      timeOfDay: '17:30',
      title: 'Lower Body Force & Hinge',
      type: 'program_session',
      workoutTemplateId: 'wk-lower-power',
      programId: 'prog-strength-dev',
      programSessionId: 'prog-strength-dev-w1-s4',
      durationMinutes: 35,
      status: 'scheduled',
      recurrence: 'none',
      notes: 'Week 1 Day 4 of 6-Week Strength Development',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sched-3',
      date: addDaysToDateKey(today, 1),
      timeOfDay: '09:00',
      title: 'Active Rest & Mobility Reset',
      type: 'rest_day',
      durationMinutes: 20,
      status: 'scheduled',
      recurrence: 'none',
      notes: 'Light walk and gentle stretching.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sched-4',
      date: addDaysToDateKey(today, 2),
      timeOfDay: '07:30',
      title: 'Interval Endurance & Conditioning',
      type: 'workout',
      workoutTemplateId: 'wk-metabolic-engine',
      durationMinutes: 25,
      status: 'scheduled',
      recurrence: 'weekly',
      createdAt: new Date().toISOString(),
    },
  ];
}

export function createDemoNutrition(): NutritionEntry[] {
  const today = toLocalDateKey();
  return [
    {
      id: 'nut-demo-1',
      date: today,
      mealCategory: 'Breakfast',
      foodName: 'Oatmeal with Berries & Chia (Sample)',
      calories: 340,
      proteinG: 12,
      carbsG: 54,
      fatG: 8,
      notes: 'Sample reference breakfast entry.',
      isSampleData: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'nut-demo-2',
      date: today,
      mealCategory: 'Lunch',
      foodName: 'Grilled Chicken & Quinoa Bowl (Sample)',
      calories: 520,
      proteinG: 42,
      carbsG: 48,
      fatG: 16,
      notes: 'Sample reference lunch entry.',
      isSampleData: true,
      createdAt: new Date().toISOString(),
    },
  ];
}

export function createDemoWellness(): WellnessEntry[] {
  const today = toLocalDateKey();
  return [
    {
      id: `well-${today}`,
      date: today,
      waterMl: 1500,
      sleepHours: 7.5,
      recoveryNote: 'Legs feeling ready for lower-body session this evening.',
      energyRating: 4,
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function createDemoNotifications(): AppNotification[] {
  return [
    {
      id: 'notif-demo-mode',
      title: 'Local Demo Mode Active',
      message:
        'Your workouts, goals, and activity logs persist locally in IndexedDB. Connect Supabase in Profile when ready for cloud sync.',
      category: 'system',
      read: false,
      createdAt: new Date().toISOString(),
      actionRoute: 'profile',
    },
    {
      id: 'notif-today-session',
      title: 'Scheduled Training Today',
      message: 'Lower Body Force & Hinge is scheduled for 17:30 in your local timezone.',
      category: 'reminder',
      read: false,
      createdAt: new Date().toISOString(),
      actionRoute: 'schedule',
    },
  ];
}
