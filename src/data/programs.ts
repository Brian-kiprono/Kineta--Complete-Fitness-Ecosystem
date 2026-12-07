import { MEDICAL_DISCLAIMER } from '../config/constants';
import type { WorkoutProgram } from '../types/domain';

function buildSessions(
  programId: string,
  weeks: number,
  pattern: Array<{ dayOffset: number; title: string; focus: string; workoutTemplateId: string }>,
) {
  const sessions = [];
  for (let w = 1; w <= weeks; w++) {
    for (let i = 0; i < pattern.length; i++) {
      const p = pattern[i];
      sessions.push({
        id: `${programId}-w${w}-s${i + 1}`,
        weekNumber: w,
        dayOffset: p.dayOffset,
        title: `Week ${w}: ${p.title}`,
        focus: p.focus,
        workoutTemplateId: p.workoutTemplateId,
      });
    }
  }
  return sessions;
}

export const PROGRAMS_CATALOG: WorkoutProgram[] = [
  {
    id: 'prog-beginner-foundation',
    title: '4-Week Beginner Fitness Foundation',
    subtitle: 'Build durable movement mechanics and steady weekly habits',
    description:
      'Designed for newcomers or athletes returning from time off. Combines full-body fundamentals, core control, and restorative mobility across three manageable sessions per week.',
    objective: 'Establish a 3-day/week training rhythm with confident squat, hinge, and push technique.',
    category: 'Beginner Fitness',
    difficulty: 'Beginner',
    durationWeeks: 4,
    sessionsPerWeek: 3,
    estimatedSessionMinutes: 25,
    equipment: ['Bodyweight', 'Dumbbells', 'Yoga Mat'],
    targetMuscles: ['Full Body', 'Core', 'Mobility'],
    coverTone: 'emerald',
    disclaimerNote: MEDICAL_DISCLAIMER,
    sessions: buildSessions('prog-beginner-foundation', 4, [
      { dayOffset: 0, title: 'Full-Body Athletic Foundation', focus: 'Movement mechanics', workoutTemplateId: 'wk-foundation-full' },
      { dayOffset: 2, title: 'Core & Posture Control', focus: 'Trunk bracing', workoutTemplateId: 'wk-core-precision' },
      { dayOffset: 4, title: 'Mobility & Recovery Flow', focus: 'Joint range', workoutTemplateId: 'wk-mobility-reset' },
    ]),
  },
  {
    id: 'prog-strength-dev',
    title: '6-Week Strength Development',
    subtitle: 'Progressive upper/lower split for measurable force gains',
    description:
      'A structured four-session weekly split alternating upper-body push/pull power with lower-body force and posterior chain strength.',
    objective: 'Increase working dumbbell load and strict repetition quality across compound lifts.',
    category: 'Strength Training',
    difficulty: 'Intermediate',
    durationWeeks: 6,
    sessionsPerWeek: 4,
    estimatedSessionMinutes: 36,
    equipment: ['Dumbbells', 'Kettlebell', 'Pull-Up Bar', 'Yoga Mat'],
    targetMuscles: ['Chest', 'Back', 'Quadriceps', 'Hamstrings', 'Shoulders'],
    coverTone: 'ember',
    disclaimerNote: MEDICAL_DISCLAIMER,
    sessions: buildSessions('prog-strength-dev', 6, [
      { dayOffset: 0, title: 'Upper Push & Pull', focus: 'Press & pull strength', workoutTemplateId: 'wk-upper-strength' },
      { dayOffset: 1, title: 'Lower Force & Hinge', focus: 'Squat & RDL', workoutTemplateId: 'wk-lower-power' },
      { dayOffset: 3, title: 'Upper Volume & Accessories', focus: 'Shoulders & arms', workoutTemplateId: 'wk-upper-strength' },
      { dayOffset: 5, title: 'Lower Unilateral & Conditioning', focus: 'Split squat & hinge', workoutTemplateId: 'wk-lower-power' },
    ]),
  },
  {
    id: 'prog-core-30',
    title: '30-Day Core Consistency',
    subtitle: 'Four-week trunk resilience and spinal stability challenge',
    description:
      'Focused 20-minute core and hip-stability blocks paired with bodyweight conditioning to improve balance, posture, and rotational control.',
    objective: 'Complete 16 core-focused sessions over 4 weeks without lower-back strain.',
    category: 'Core Training',
    difficulty: 'Beginner',
    durationWeeks: 4,
    sessionsPerWeek: 4,
    estimatedSessionMinutes: 20,
    equipment: ['Bodyweight', 'Resistance Bands', 'Yoga Mat'],
    targetMuscles: ['Core', 'Glutes', 'Mobility'],
    coverTone: 'cobalt',
    isChallenge: true,
    disclaimerNote: MEDICAL_DISCLAIMER,
    sessions: buildSessions('prog-core-30', 4, [
      { dayOffset: 0, title: 'Precision Core Sequence', focus: 'Anti-extension', workoutTemplateId: 'wk-core-precision' },
      { dayOffset: 2, title: 'Home Core & Lower Circuit', focus: 'Bodyweight control', workoutTemplateId: 'wk-home-minimal' },
      { dayOffset: 4, title: 'Precision Core Sequence', focus: 'Anti-rotation', workoutTemplateId: 'wk-core-precision' },
      { dayOffset: 6, title: 'Mobility Reset', focus: 'Hip & thoracic release', workoutTemplateId: 'wk-mobility-reset' },
    ]),
  },
  {
    id: 'prog-endurance-8',
    title: '8-Week Endurance Builder',
    subtitle: 'Gradual aerobic engine and metabolic interval progression',
    description:
      'Combines interval conditioning blocks, full-body compound circuits, and active mobility recovery to improve work capacity.',
    objective: 'Build repeatable interval output and sustained session stamina across 8 weeks.',
    category: 'Endurance',
    difficulty: 'Intermediate',
    durationWeeks: 8,
    sessionsPerWeek: 3,
    estimatedSessionMinutes: 28,
    equipment: ['Jump Rope', 'Kettlebell', 'Dumbbells'],
    targetMuscles: ['Cardio', 'Full Body', 'Calves'],
    coverTone: 'amber',
    disclaimerNote: MEDICAL_DISCLAIMER,
    sessions: buildSessions('prog-endurance-8', 8, [
      { dayOffset: 0, title: 'Interval Conditioning', focus: 'Aerobic intervals', workoutTemplateId: 'wk-metabolic-engine' },
      { dayOffset: 2, title: 'Full-Body Foundation', focus: 'Muscular endurance', workoutTemplateId: 'wk-foundation-full' },
      { dayOffset: 4, title: 'Interval Conditioning II', focus: 'Threshold stamina', workoutTemplateId: 'wk-metabolic-engine' },
    ]),
  },
  {
    id: 'prog-mobility-21',
    title: '21-Day Mobility Reset',
    subtitle: 'Daily-friendly joint health, hip rotation, and posture relief',
    description:
      'A restorative three-week protocol addressing stiff hips, thoracic spine restriction, and post-desk muscle tension.',
    objective: 'Restore comfortable end-range hip and shoulder motion in under 20 minutes per session.',
    category: 'Mobility',
    difficulty: 'Beginner',
    durationWeeks: 3,
    sessionsPerWeek: 4,
    estimatedSessionMinutes: 18,
    equipment: ['Bodyweight', 'Yoga Mat'],
    targetMuscles: ['Mobility', 'Stretching', 'Core'],
    coverTone: 'stone',
    isChallenge: true,
    disclaimerNote: MEDICAL_DISCLAIMER,
    sessions: buildSessions('prog-mobility-21', 3, [
      { dayOffset: 0, title: 'Hip & Thoracic Reset', focus: 'Joint rotation', workoutTemplateId: 'wk-mobility-reset' },
      { dayOffset: 1, title: 'Core & Glute Activation', focus: 'Pelvic balance', workoutTemplateId: 'wk-core-precision' },
      { dayOffset: 3, title: 'Full Mobility Flow', focus: 'Active flexibility', workoutTemplateId: 'wk-mobility-reset' },
      { dayOffset: 5, title: 'Restorative Stretch', focus: 'Recovery', workoutTemplateId: 'wk-mobility-reset' },
    ]),
  },
  {
    id: 'prog-home-4wk',
    title: '4-Week Home Workout Program',
    subtitle: 'Zero-machine training built for apartments and travel',
    description:
      'High-return bodyweight strength and conditioning circuits requiring only a mat and minimal floor space.',
    objective: 'Maintain consistent strength and cardio output at home with zero gym equipment.',
    category: 'Home Workouts',
    difficulty: 'Beginner',
    durationWeeks: 4,
    sessionsPerWeek: 3,
    estimatedSessionMinutes: 22,
    equipment: ['Bodyweight', 'Yoga Mat'],
    targetMuscles: ['Full Body', 'Chest', 'Quadriceps', 'Core'],
    coverTone: 'slate',
    disclaimerNote: MEDICAL_DISCLAIMER,
    sessions: buildSessions('prog-home-4wk', 4, [
      { dayOffset: 0, title: 'Bodyweight Express A', focus: 'Full-body circuit', workoutTemplateId: 'wk-home-minimal' },
      { dayOffset: 2, title: 'Core & Stability', focus: 'Trunk control', workoutTemplateId: 'wk-core-precision' },
      { dayOffset: 4, title: 'Bodyweight Express B', focus: 'Stamina & legs', workoutTemplateId: 'wk-home-minimal' },
    ]),
  },
  {
    id: 'prog-full-body-6',
    title: '6-Week Full Body Development',
    subtitle: 'Balanced hypertrophy, strength, and athletic conditioning',
    description:
      'Three comprehensive full-body training days mixing heavy compound patterns, unilateral accessories, and interval work.',
    objective: 'Develop balanced whole-body muscular strength and cardiovascular resilience.',
    category: 'Muscle Building',
    difficulty: 'Intermediate',
    durationWeeks: 6,
    sessionsPerWeek: 3,
    estimatedSessionMinutes: 35,
    equipment: ['Dumbbells', 'Kettlebell', 'Pull-Up Bar', 'Yoga Mat'],
    targetMuscles: ['Full Body', 'Back', 'Chest', 'Hamstrings', 'Quadriceps'],
    coverTone: 'ember',
    disclaimerNote: MEDICAL_DISCLAIMER,
    sessions: buildSessions('prog-full-body-6', 6, [
      { dayOffset: 0, title: 'Full-Body Strength Focus', focus: 'Squat & press', workoutTemplateId: 'wk-foundation-full' },
      { dayOffset: 2, title: 'Upper & Posterior Power', focus: 'Pull & hinge', workoutTemplateId: 'wk-upper-strength' },
      { dayOffset: 4, title: 'Lower & Metabolic Finish', focus: 'Legs & intervals', workoutTemplateId: 'wk-lower-power' },
    ]),
  },
];
