import { describe, expect, it } from 'vitest';
import { PROGRAMS_CATALOG } from '../data/programs';
import { createDemoActivities, createDemoProfile, createDemoSessionLogs } from '../data/seed';
import { CURATED_WORKOUTS } from '../data/workouts';
import { computeAchievements } from '../services/achievementsService';
import { calculateGoalProgress } from '../services/goalProgressService';
import { getTodaysAndRecommendedWorkouts } from '../services/recommendationService';
import { toLocalDateKey } from '../utils/date';

describe('Domain Services', () => {
  it('computes achievements strictly from recorded sessions and activities', () => {
    const empty = computeAchievements([], [], [], PROGRAMS_CATALOG);
    expect(empty.every((a) => !a.unlocked)).toBe(true);

    const demoSessions = createDemoSessionLogs();
    const demoActivities = createDemoActivities();
    const earned = computeAchievements(
      demoSessions,
      demoActivities,
      [],
      PROGRAMS_CATALOG,
    );
    const firstWorkout = earned.find((a) => a.id === 'ach-first-workout');
    const fiveWorkouts = earned.find((a) => a.id === 'ach-five-workouts');
    expect(firstWorkout?.unlocked).toBe(true);
    expect(fiveWorkouts?.unlocked).toBe(true);
  });

  it('calculates goal progress accurately for weekly workout goals', () => {
    const today = toLocalDateKey();
    const sessions = createDemoSessionLogs();
    const activities = createDemoActivities();
    const result = calculateGoalProgress(
      {
        id: 'g1',
        title: '3 workouts weekly',
        description: '',
        metricType: 'workouts_per_week',
        targetValue: 3,
        unit: 'workouts',
        period: 'weekly',
        startDate: today,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      sessions,
      activities,
    );
    expect(result.target).toBe(3);
    expect(result.current).toBeGreaterThanOrEqual(0);
    expect(result.percent).toBeLessThanOrEqual(100);
  });

  it('generates personalized workout recommendations without crashing on empty logs', () => {
    const profile = createDemoProfile();
    const { todayPick, recommendations } = getTodaysAndRecommendedWorkouts(
      profile,
      CURATED_WORKOUTS,
      [],
      [],
      PROGRAMS_CATALOG,
      [],
    );
    expect(todayPick).not.toBeNull();
    expect(recommendations.length).toBeGreaterThan(0);
  });
});
