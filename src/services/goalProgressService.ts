import type { FitnessGoal, WorkoutSessionLog, ActivityRecord } from '../types/domain';
import { getStartOfWeekKey, toLocalDateKey } from '../utils/date';

export interface GoalProgressResult {
  current: number;
  target: number;
  percent: number;
  isAchieved: boolean;
}

export function calculateGoalProgress(
  goal: FitnessGoal,
  sessionLogs: WorkoutSessionLog[],
  activities: ActivityRecord[],
): GoalProgressResult {
  const today = toLocalDateKey();
  const weekStart = getStartOfWeekKey(today);
  const monthStart = `${today.slice(0, 7)}-01`;

  const periodStart =
    goal.period === 'daily'
      ? today
      : goal.period === 'weekly'
        ? weekStart
        : goal.period === 'monthly'
          ? monthStart
          : goal.startDate;

  const filteredSessions = sessionLogs.filter((s) => {
    const dateKey = toLocalDateKey(new Date(s.completedAt));
    return dateKey >= periodStart && (!goal.endDate || dateKey <= goal.endDate);
  });

  const filteredActivities = activities.filter(
    (a) => a.date >= periodStart && (!goal.endDate || a.date <= goal.endDate),
  );

  let current = 0;

  switch (goal.metricType) {
    case 'workouts_per_week':
    case 'total_sessions':
      current = filteredSessions.length;
      break;
    case 'active_minutes': {
      const fromActivities = filteredActivities.reduce((sum, a) => sum + a.durationMinutes, 0);
      // Avoid double-counting workout_session activities if already logged
      current = fromActivities;
      break;
    }
    case 'distance_km':
      current =
        Math.round(
          filteredActivities.reduce((sum, a) => sum + (a.distanceKm ?? 0), 0) * 10,
        ) / 10;
      break;
    case 'consistency_days': {
      const uniqueDays = new Set<string>();
      for (const s of filteredSessions) {
        uniqueDays.add(toLocalDateKey(new Date(s.completedAt)));
      }
      for (const a of filteredActivities) {
        uniqueDays.add(a.date);
      }
      current = uniqueDays.size;
      break;
    }
  }

  const target = Math.max(1, goal.targetValue);
  const percent = Math.min(100, Math.round((current / target) * 100));

  return {
    current,
    target,
    percent,
    isAchieved: current >= target,
  };
}
