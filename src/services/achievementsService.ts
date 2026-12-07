import type {
  Achievement,
  ActivityRecord,
  ProgramEnrollment,
  WorkoutProgram,
  WorkoutSessionLog,
} from '../types/domain';
import { getStartOfWeekKey, toLocalDateKey } from '../utils/date';

export function computeAchievements(
  sessionLogs: WorkoutSessionLog[],
  activities: ActivityRecord[],
  enrollments: ProgramEnrollment[],
  programs: WorkoutProgram[],
): Achievement[] {
  const completedSessions = sessionLogs.filter(
    (s) => s.completionStatus === 'completed' || s.totalSetsCompleted > 0,
  );
  const totalSessions = completedSessions.length;

  // Unique active dates across sessions & activities
  const activeDates = new Set<string>();
  for (const log of completedSessions) {
    activeDates.add(toLocalDateKey(new Date(log.completedAt)));
  }
  for (const act of activities) {
    activeDates.add(act.date);
  }

  // Sessions in current week
  const weekStart = getStartOfWeekKey();
  const weeklyWorkouts = completedSessions.filter(
    (s) => toLocalDateKey(new Date(s.completedAt)) >= weekStart,
  ).length;

  // Completed program count
  const completedPrograms = enrollments.filter((enr) => {
    const prog = programs.find((p) => p.id === enr.programId);
    if (!prog) return false;
    return enr.status === 'completed' || enr.completedSessionIds.length >= prog.sessions.length;
  }).length;

  // Personal record detected (logged weight > 0 on at least 2 sessions for same exercise with increase)
  const maxByExercise = new Map<string, number[]>();
  for (const log of [...completedSessions].reverse()) {
    for (const ex of log.exercises) {
      const topWeight = Math.max(0, ...ex.sets.map((st) => st.weightKg ?? 0));
      if (topWeight > 0) {
        const arr = maxByExercise.get(ex.exerciseId) ?? [];
        arr.push(topWeight);
        maxByExercise.set(ex.exerciseId, arr);
      }
    }
  }
  let hasPrIncrease = false;
  for (const weights of maxByExercise.values()) {
    if (weights.length >= 2 && weights[weights.length - 1] > weights[0]) {
      hasPrIncrease = true;
      break;
    }
  }

  // Monthly active minutes
  const currentMonthPrefix = toLocalDateKey().slice(0, 7);
  const monthlyActiveMinutes = activities
    .filter((a) => a.date.startsWith(currentMonthPrefix))
    .reduce((acc, a) => acc + a.durationMinutes, 0);

  return [
    {
      id: 'ach-first-workout',
      title: 'First Session Complete',
      description: 'Finish your first guided workout session.',
      criteria: '1 completed workout',
      unlocked: totalSessions >= 1,
      unlockedAt: completedSessions[completedSessions.length - 1]?.completedAt,
      progressCurrent: Math.min(1, totalSessions),
      progressTarget: 1,
    },
    {
      id: 'ach-five-workouts',
      title: 'Five-Session Momentum',
      description: 'Complete five structured workouts.',
      criteria: '5 completed workouts',
      unlocked: totalSessions >= 5,
      progressCurrent: Math.min(5, totalSessions),
      progressTarget: 5,
    },
    {
      id: 'ach-ten-workouts',
      title: 'Ten-Session Milestone',
      description: 'Reach ten logged workout sessions.',
      criteria: '10 completed workouts',
      unlocked: totalSessions >= 10,
      progressCurrent: Math.min(10, totalSessions),
      progressTarget: 10,
    },
    {
      id: 'ach-first-week',
      title: 'Weekly Rhythm',
      description: 'Complete at least three workouts in a single week.',
      criteria: '3+ workouts this week',
      unlocked: weeklyWorkouts >= 3,
      progressCurrent: Math.min(3, weeklyWorkouts),
      progressTarget: 3,
    },
    {
      id: 'ach-consistency-7',
      title: 'Seven Active Days',
      description: 'Accumulate seven distinct active training days.',
      criteria: '7 active days recorded',
      unlocked: activeDates.size >= 7,
      progressCurrent: Math.min(7, activeDates.size),
      progressTarget: 7,
    },
    {
      id: 'ach-pr',
      title: 'Strength Progression',
      description: 'Improve working weight on a tracked exercise across sessions.',
      criteria: '1 documented load increase',
      unlocked: hasPrIncrease,
      progressCurrent: hasPrIncrease ? 1 : 0,
      progressTarget: 1,
    },
    {
      id: 'ach-monthly-300',
      title: 'Monthly Movement Target',
      description: 'Log 300 active minutes in the current calendar month.',
      criteria: '300 active minutes this month',
      unlocked: monthlyActiveMinutes >= 300,
      progressCurrent: Math.min(300, monthlyActiveMinutes),
      progressTarget: 300,
    },
    {
      id: 'ach-program',
      title: 'Program Finisher',
      description: 'Complete every scheduled session in an enrolled program.',
      criteria: '1 program completed',
      unlocked: completedPrograms >= 1,
      progressCurrent: Math.min(1, completedPrograms),
      progressTarget: 1,
    },
  ];
}
