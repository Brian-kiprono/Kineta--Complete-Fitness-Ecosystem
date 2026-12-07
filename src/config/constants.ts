import type {
  ActivityCategory,
  DifficultyLevel,
  EquipmentType,
  MuscleGroup,
  ProgramCategory,
} from '../types/domain';

export const APP_VERSION = '1.0.0';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Quadriceps',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Core',
  'Full Body',
  'Cardio',
  'Mobility',
  'Stretching',
];

export const EQUIPMENT_TYPES: EquipmentType[] = [
  'Bodyweight',
  'Dumbbells',
  'Barbell',
  'Kettlebell',
  'Resistance Bands',
  'Pull-Up Bar',
  'Cable Machine',
  'Yoga Mat',
  'Jump Rope',
  'Cardio Machine',
];

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const PROGRAM_CATEGORIES: ProgramCategory[] = [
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
];

export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'Workout',
  'Walking',
  'Running',
  'Cycling',
  'Swimming',
  'Mobility',
  'Other',
];

/**
 * Transparent MET (Metabolic Equivalent of Task) estimates used ONLY when
 * explicitly labeled as rough activity energy estimates (assuming a reference
 * 70 kg adult unless user specifies weight). Never presented as sensor data.
 */
export const MET_ESTIMATES: Record<ActivityCategory, number> = {
  Workout: 5.5,
  Walking: 3.5,
  Running: 8.5,
  Cycling: 7.0,
  Swimming: 6.5,
  Mobility: 2.5,
  Other: 4.0,
};

export const REFERENCE_BODY_WEIGHT_KG = 70;

export const DEMO_NUTRITION_REFERENCE_FOODS = [
  { name: 'Oatmeal with Berries & Chia (Sample)', category: 'Breakfast', calories: 340, proteinG: 12, carbsG: 54, fatG: 8 },
  { name: 'Grilled Chicken & Quinoa Bowl (Sample)', category: 'Lunch', calories: 520, proteinG: 42, carbsG: 48, fatG: 16 },
  { name: 'Greek Yogurt & Almonds (Sample)', category: 'Snack', calories: 220, proteinG: 18, carbsG: 14, fatG: 10 },
  { name: 'Baked Salmon, Sweet Potato & Greens (Sample)', category: 'Dinner', calories: 590, proteinG: 40, carbsG: 45, fatG: 24 },
] as const;

export const MEDICAL_DISCLAIMER =
  'Kineta programs and nutrition logs are educational tools for general fitness planning and do not constitute medical advice or medically prescribed training.';
