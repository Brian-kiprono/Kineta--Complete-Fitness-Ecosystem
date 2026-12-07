import {
  ArrowRight,
  BarChart3,
  Calendar,
  Dumbbell,
  Library,
  Play,
  Plus,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, Card, Input, Modal } from '../components/ui/Primitives';
import { ActivityRings } from '../components/visuals/ActivityRings';
import { ProgramCover } from '../components/visuals/ProgramCover';
import { getTodaysAndRecommendedWorkouts } from '../services/recommendationService';
import { useAppStore } from '../stores/useAppStore';
import {
  formatFullDate,
  getGreetingByHour,
  getStartOfWeekKey,
  toLocalDateKey,
} from '../utils/date';

export function HomePage({ onOpenQuickActivity }: { onOpenQuickActivity: () => void }) {
  const profile = useAppStore((s) => s.profile);
  const workoutTemplates = useAppStore((s) => s.workoutTemplates);
  const sessionLogs = useAppStore((s) => s.sessionLogs);
  const enrollments = useAppStore((s) => s.enrollments);
  const programs = useAppStore((s) => s.programs);
  const scheduleEvents = useAppStore((s) => s.scheduleEvents);
  const activities = useAppStore((s) => s.activities);
  const startWorkout = useAppStore((s) => s.startWorkout);
  const setActiveRoute = useAppStore((s) => s.setActiveRoute);
  const updateProfile = useAppStore((s) => s.updateProfile);

  const [targetsModalOpen, setTargetsModalOpen] = useState(false);
  const [moveTargetInput, setMoveTargetInput] = useState(
    profile?.dailyMoveMinutesTarget ?? 45,
  );
  const [exTargetInput, setExTargetInput] = useState(
    profile?.dailyExerciseMinutesTarget ?? 30,
  );
  const [weeklyTargetInput, setWeeklyTargetInput] = useState(
    profile?.weeklyWorkoutsTarget ?? 4,
  );

  const todayKey = toLocalDateKey();
  const weekStartKey = getStartOfWeekKey(todayKey);

  const dailySummary = useMemo(() => {
    const todayActs = activities.filter((a) => a.date === todayKey);
    const moveMinutes = todayActs.reduce((sum, a) => sum + a.durationMinutes, 0);
    const structuredMinutes = todayActs
      .filter((a) => a.category === 'Workout' || a.category === 'Mobility')
      .reduce((sum, a) => sum + a.durationMinutes, 0);
    return {
      moveMinutes,
      structuredMinutes,
      completedCount: todayActs.length,
    };
  }, [activities, todayKey]);

  const weeklySummary = useMemo(() => {
    const weekLogs = sessionLogs.filter(
      (s) => toLocalDateKey(new Date(s.completedAt)) >= weekStartKey,
    );
    const weekActs = activities.filter((a) => a.date >= weekStartKey);
    const totalMinutes = weekActs.reduce((sum, a) => sum + a.durationMinutes, 0);
    const activeDaySet = new Set<string>();
    weekLogs.forEach((l) => activeDaySet.add(toLocalDateKey(new Date(l.completedAt))));
    weekActs.forEach((a) => activeDaySet.add(a.date));

    const target = profile?.weeklyWorkoutsTarget ?? 4;
    const consistencyPct = Math.min(
      100,
      Math.round((weekLogs.length / Math.max(1, target)) * 100),
    );

    return {
      completedWorkouts: weekLogs.length,
      totalMinutes,
      activeDays: activeDaySet.size,
      consistencyPct,
      target,
    };
  }, [sessionLogs, activities, weekStartKey, profile?.weeklyWorkoutsTarget]);

  const { todayPick, recommendations } = useMemo(() => {
    if (!profile) return { todayPick: null, recommendations: [] };
    return getTodaysAndRecommendedWorkouts(
      profile,
      workoutTemplates,
      sessionLogs,
      enrollments,
      programs,
      scheduleEvents,
    );
  }, [profile, workoutTemplates, sessionLogs, enrollments, programs, scheduleEvents]);

  if (!profile) return null;

  const remainingMove = Math.max(
    0,
    profile.dailyMoveMinutesTarget - dailySummary.moveMinutes,
  );

  const handleSaveTargets = async () => {
    await updateProfile({
      ...profile,
      dailyMoveMinutesTarget: Math.max(10, Number(moveTargetInput) || 45),
      dailyExerciseMinutesTarget: Math.max(10, Number(exTargetInput) || 30),
      weeklyWorkoutsTarget: Math.max(1, Number(weeklyTargetInput) || 4),
    });
    setTargetsModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Greeting & Date Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#707784] dark:text-[#7C8492]">
            {formatFullDate()} · Local Demo Mode
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#111317] dark:text-[#F3F4F6] mt-1 text-balance">
            {getGreetingByHour()}, {profile.displayName.split(' ')[0]}
          </h2>
          <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
            {remainingMove > 0
              ? `${remainingMove} active minutes remaining to reach today’s movement goal.`
              : 'Today’s daily movement target is complete.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="secondary" size="sm" onClick={onOpenQuickActivity}>
            <Plus className="w-4 h-4" />
            Add Activity
          </Button>
          {todayPick && (
            <Button
              size="sm"
              onClick={() =>
                startWorkout(
                  todayPick.workout,
                  todayPick.programContext
                    ? {
                        programId: todayPick.programContext.programId,
                        programSessionId: todayPick.programContext.sessionId,
                      }
                    : undefined,
                )
              }
            >
              <Play className="w-4 h-4" />
              Start Today’s Workout
            </Button>
          )}
        </div>
      </section>

      {/* Primary Split: Daily Activity Rings + Today's Workout Spotlight */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-5 p-6 flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-3 mb-4 min-w-0">
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-[#111317] dark:text-[#F3F4F6]">
                Daily Activity Rings
              </h3>
              <p className="text-xs text-[#707784] dark:text-[#7C8492] truncate">
                Calculated from logged workouts & manual entries
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMoveTargetInput(profile.dailyMoveMinutesTarget);
                setExTargetInput(profile.dailyExerciseMinutesTarget);
                setWeeklyTargetInput(profile.weeklyWorkoutsTarget);
                setTargetsModalOpen(true);
              }}
              aria-label="Customize daily ring targets"
              className="min-h-[40px] min-w-[40px] shrink-0 flex items-center justify-center rounded-xl text-[#4B515C] dark:text-[#B4BAC4] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          <ActivityRings
            moveMinutes={dailySummary.moveMinutes}
            moveTarget={profile.dailyMoveMinutesTarget}
            exerciseMinutes={dailySummary.structuredMinutes}
            exerciseTarget={profile.dailyExerciseMinutesTarget}
            weeklyWorkouts={weeklySummary.completedWorkouts}
            weeklyTarget={weeklySummary.target}
          />

          <div className="mt-5 pt-4 border-t border-[#E4E4DF] dark:border-[#232832] flex items-center justify-between gap-2 text-xs text-[#707784] dark:text-[#7C8492]">
            <span className="truncate">{dailySummary.completedCount} activities recorded today</span>
            <button
              type="button"
              onClick={() => setActiveRoute('activity')}
              className="font-medium text-[#E84D27] hover:underline cursor-pointer shrink-0"
            >
              View Daily Log
            </button>
          </div>
        </Card>

        {todayPick && (
          <Card className="lg:col-span-7 overflow-hidden flex flex-col justify-between min-w-0">
            <ProgramCover
              tone="ember"
              category={todayPick.workout.category}
              durationWeeks={1}
              compact
            />
            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div>
                <p className="text-xs font-medium text-[#E84D27]">
                  Today’s Recommended Session
                </p>
                <h3 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6] mt-1">
                  {todayPick.workout.title}
                </h3>
                <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1.5">
                  {todayPick.reason}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#707784] dark:text-[#7C8492] mt-3">
                  <span>{todayPick.workout.estimatedMinutes} min</span>
                  <span aria-hidden="true">·</span>
                  <span>{todayPick.workout.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span>{todayPick.workout.equipment.join(', ')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{todayPick.workout.targetMuscles.slice(0, 3).join(', ')}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E4E4DF] dark:border-[#232832]">
                <span className="text-xs text-[#707784] dark:text-[#7C8492]">
                  {todayPick.workout.exercises.length} exercises in sequence
                </span>
                <div className="flex items-center gap-2.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setActiveRoute('workouts')}
                  >
                    All Workouts
                  </Button>
                  <Button
                    onClick={() =>
                      startWorkout(
                        todayPick.workout,
                        todayPick.programContext
                          ? {
                              programId: todayPick.programContext.programId,
                              programSessionId: todayPick.programContext.sessionId,
                            }
                          : undefined,
                      )
                    }
                  >
                    <Play className="w-4 h-4" />
                    Start Workout
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}
      </section>

      {/* Weekly Overview Strip */}
      <section aria-labelledby="weekly-overview-heading">
        <div className="flex items-center justify-between mb-3">
          <h3
            id="weekly-overview-heading"
            className="text-base font-semibold text-[#111317] dark:text-[#F3F4F6]"
          >
            This Week’s Training Overview
          </h3>
          <button
            type="button"
            onClick={() => setActiveRoute('progress')}
            className="text-xs font-medium text-[#E84D27] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Full Analytics
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <Card className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E4E4DF] dark:divide-[#232832]">
          <div className="p-5">
            <span className="text-xs text-[#707784] dark:text-[#7C8492]">
              Completed Workouts
            </span>
            <p className="text-2xl font-bold font-mono tabular-nums mt-1">
              {weeklySummary.completedWorkouts}
              <span className="text-sm font-normal text-[#707784]">
                {' '}
                / {weeklySummary.target}
              </span>
            </p>
          </div>
          <div className="p-5">
            <span className="text-xs text-[#707784] dark:text-[#7C8492]">
              Total Active Time
            </span>
            <p className="text-2xl font-bold font-mono tabular-nums mt-1">
              {weeklySummary.totalMinutes}
              <span className="text-sm font-normal text-[#707784]"> min</span>
            </p>
          </div>
          <div className="p-5">
            <span className="text-xs text-[#707784] dark:text-[#7C8492]">Active Days</span>
            <p className="text-2xl font-bold font-mono tabular-nums mt-1">
              {weeklySummary.activeDays}
              <span className="text-sm font-normal text-[#707784]"> / 7</span>
            </p>
          </div>
          <div className="p-5">
            <span className="text-xs text-[#707784] dark:text-[#7C8492]">
              Weekly Goal Progress
            </span>
            <p className="text-2xl font-bold font-mono tabular-nums mt-1">
              {weeklySummary.consistencyPct}%
            </p>
          </div>
        </Card>
      </section>

      {/* Personalized Recommendations */}
      <section aria-labelledby="recommendations-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3
            id="recommendations-heading"
            className="text-base font-semibold text-[#111317] dark:text-[#F3F4F6]"
          >
            Recommended For Your Profile
          </h3>
          <button
            type="button"
            onClick={() => setActiveRoute('discover')}
            className="text-xs font-medium text-[#E84D27] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Explore Programs
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendations.map(({ workout, reason }) => (
            <Card key={workout.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs text-[#707784] dark:text-[#7C8492]">
                  <span>{workout.category}</span>
                  <span className="font-mono tabular-nums">{workout.estimatedMinutes} min</span>
                </div>
                <h4 className="text-base font-semibold text-[#111317] dark:text-[#F3F4F6] mt-1.5">
                  {workout.title}
                </h4>
                <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4] mt-1.5 leading-relaxed">
                  {reason}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#E4E4DF] dark:border-[#232832]">
                <span className="text-xs text-[#707784] dark:text-[#7C8492]">
                  {workout.difficulty}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => startWorkout(workout)}
                >
                  <Play className="w-3.5 h-3.5" />
                  Start
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section aria-labelledby="quick-actions-heading" className="space-y-3">
        <h3
          id="quick-actions-heading"
          className="text-base font-semibold text-[#111317] dark:text-[#F3F4F6]"
        >
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              label: 'Start Workout',
              icon: Dumbbell,
              action: () => setActiveRoute('workouts'),
            },
            {
              label: 'Browse Exercises',
              icon: Library,
              action: () => setActiveRoute('exercises'),
            },
            {
              label: 'View Progress',
              icon: BarChart3,
              action: () => setActiveRoute('progress'),
            },
            {
              label: 'Add Activity',
              icon: Plus,
              action: onOpenQuickActivity,
            },
            {
              label: 'Schedule Training',
              icon: Calendar,
              action: () => setActiveRoute('schedule'),
            },
            {
              label: 'Set a Goal',
              icon: Target,
              action: () => setActiveRoute('progress'),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="flex flex-col items-start gap-2.5 p-4 rounded-2xl bg-white dark:bg-[#13161B] border border-[#E4E4DF] dark:border-[#232832] hover:border-[#E84D27] dark:hover:border-[#F25F3A] text-left transition-colors cursor-pointer min-h-[84px]"
              >
                <Icon className="w-4 h-4 text-[#E84D27]" />
                <span className="text-xs font-semibold text-[#111317] dark:text-[#F3F4F6]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Customize Ring Targets Modal */}
      <Modal
        open={targetsModalOpen}
        onClose={() => setTargetsModalOpen(false)}
        title="Customize Activity Ring Targets"
        subtitle="Set daily movement, structured training, and weekly workout goals"
      >
        <div className="space-y-4">
          <Input
            label="Daily Movement Goal (minutes)"
            type="number"
            min={10}
            max={240}
            value={moveTargetInput}
            onChange={(e) => setMoveTargetInput(Number(e.target.value))}
          />
          <Input
            label="Daily Structured Training Goal (minutes)"
            type="number"
            min={10}
            max={180}
            value={exTargetInput}
            onChange={(e) => setExTargetInput(Number(e.target.value))}
          />
          <Input
            label="Weekly Workouts Target (sessions)"
            type="number"
            min={1}
            max={14}
            value={weeklyTargetInput}
            onChange={(e) => setWeeklyTargetInput(Number(e.target.value))}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setTargetsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveTargets}>Save Targets</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
