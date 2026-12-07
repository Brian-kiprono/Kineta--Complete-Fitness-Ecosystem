import { zodResolver } from '@hookform/resolvers/zod';
import { Award, CheckCircle2, Pause, Play, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  SegmentedTabs,
  Select,
  Textarea,
} from '../components/ui/Primitives';
import { computeAchievements } from '../services/achievementsService';
import { calculateGoalProgress } from '../services/goalProgressService';
import { useAppStore } from '../stores/useAppStore';
import { addDaysToDateKey, formatReadableDate, toLocalDateKey } from '../utils/date';
import { createId, sanitizeText } from '../utils/sanitize';
import { formatDurationClock } from '../utils/timers';
import { formatDistance, formatWeight, toDisplayWeightValue, weightUnitLabel } from '../utils/units';
import { goalFormSchema, type GoalFormValues } from '../validation/schemas';

export function ProgressPage() {
  const sessionLogs = useAppStore((s) => s.sessionLogs);
  const activities = useAppStore((s) => s.activities);
  const goals = useAppStore((s) => s.goals);
  const enrollments = useAppStore((s) => s.enrollments);
  const programs = useAppStore((s) => s.programs);
  const profile = useAppStore((s) => s.profile);
  const saveGoal = useAppStore((s) => s.saveGoal);
  const deleteGoal = useAppStore((s) => s.deleteGoal);

  const unitSystem = profile?.unitSystem ?? 'metric';

  const [rangeDays, setRangeDays] = useState<'7' | '30'>('7');
  const [goalModalOpen, setGoalModalOpen] = useState(false);

  const hasDemoLogs =
    sessionLogs.some((s) => s.isDemoData) || activities.some((a) => a.isDemoData);

  // 1. Daily Active Minutes & Sessions Chart Data
  const dailyTrendData = useMemo(() => {
    const days = rangeDays === '7' ? 7 : 30;
    const today = toLocalDateKey();
    const rows = [];
    for (let i = days - 1; i >= 0; i--) {
      const dateKey = addDaysToDateKey(today, -i);
      const dayMinutes = activities
        .filter((a) => a.date === dateKey)
        .reduce((sum, a) => sum + a.durationMinutes, 0);
      const dayDistance =
        Math.round(
          activities
            .filter((a) => a.date === dateKey)
            .reduce((sum, a) => sum + (a.distanceKm ?? 0), 0) * 10,
        ) / 10;
      rows.push({
        date: dateKey,
        label: dateKey.slice(5),
        minutes: dayMinutes,
        distance: dayDistance,
      });
    }
    return rows;
  }, [activities, rangeDays]);

  // 2. Strength Exercise Progression Data (only exercises with weighted logs)
  const weightedExercises = useMemo(() => {
    const map = new Map<string, string>();
    for (const log of sessionLogs) {
      for (const ex of log.exercises) {
        if (ex.sets.some((s) => s.completed && (s.weightKg ?? 0) > 0)) {
          map.set(ex.exerciseId, ex.exerciseName);
        }
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [sessionLogs]);

  const [selectedExId, setSelectedExId] = useState<string>('');
  const activeExId =
    selectedExId && weightedExercises.some((e) => e.id === selectedExId)
      ? selectedExId
      : weightedExercises[0]?.id ?? '';

  const strengthProgressionData = useMemo(() => {
    if (!activeExId) return [];
    const points: Array<{ date: string; maxWeight: number; reps: number }> = [];
    for (const log of [...sessionLogs].reverse()) {
      const found = log.exercises.find((e) => e.exerciseId === activeExId);
      if (!found) continue;
      const completedSets = found.sets.filter((s) => s.completed && (s.weightKg ?? 0) > 0);
      if (completedSets.length === 0) continue;
      const topKg = Math.max(...completedSets.map((s) => s.weightKg ?? 0));
      const totalReps = completedSets.reduce((sum, s) => sum + (s.reps ?? 0), 0);
      points.push({
        date: toLocalDateKey(new Date(log.completedAt)).slice(5),
        maxWeight: toDisplayWeightValue(topKg, unitSystem),
        reps: totalReps,
      });
    }
    return points;
  }, [sessionLogs, activeExId, unitSystem]);

  // 3. Personal Records computed from real logs
  const personalRecords = useMemo(() => {
    const prMap = new Map<
      string,
      { name: string; maxKg: number; bestReps: number; date: string }
    >();
    for (const log of sessionLogs) {
      for (const ex of log.exercises) {
        for (const s of ex.sets) {
          if (!s.completed) continue;
          const weight = s.weightKg ?? 0;
          const reps = s.reps ?? 0;
          if (weight <= 0 && reps <= 0) continue;
          const existing = prMap.get(ex.exerciseId);
          if (
            !existing ||
            weight > existing.maxKg ||
            (weight === existing.maxKg && reps > existing.bestReps)
          ) {
            prMap.set(ex.exerciseId, {
              name: ex.exerciseName,
              maxKg: weight,
              bestReps: reps,
              date: toLocalDateKey(new Date(log.completedAt)),
            });
          }
        }
      }
    }
    return Array.from(prMap.values());
  }, [sessionLogs]);

  // 4. Achievements calculated dynamically
  const achievements = useMemo(
    () => computeAchievements(sessionLogs, activities, enrollments, programs),
    [sessionLogs, activities, enrollments, programs],
  );

  // Goal Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GoalFormValues>({
    resolver: zodResolver(goalFormSchema) as never,
    defaultValues: {
      title: '',
      description: '',
      metricType: 'workouts_per_week',
      targetValue: 3,
      period: 'weekly',
    },
  });

  const onCreateGoal = async (values: GoalFormValues) => {
    const unitMap: Record<GoalFormValues['metricType'], string> = {
      workouts_per_week: 'workouts',
      total_sessions: 'sessions',
      distance_km: 'km',
      active_minutes: 'min',
      consistency_days: 'days',
    };
    const nowIso = new Date().toISOString();
    await saveGoal({
      id: createId('goal'),
      title: sanitizeText(values.title, 90),
      description: sanitizeText(values.description, 240),
      metricType: values.metricType,
      targetValue: values.targetValue,
      unit: unitMap[values.metricType],
      period: values.period,
      startDate: toLocalDateKey(),
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    reset();
    setGoalModalOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6]">
            Progress, Goals & Analytics
          </h2>
          <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
            {hasDemoLogs
              ? 'Charts include clearly labeled Local Demo Data alongside your new logs.'
              : 'All charts and personal records are calculated directly from your logged training.'}
          </p>
        </div>

        <SegmentedTabs
          value={rangeDays}
          onChange={setRangeDays}
          tabs={[
            { value: '7', label: 'Last 7 Days' },
            { value: '30', label: 'Last 30 Days' },
          ]}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 sm:p-6 space-y-4 min-w-0">
          <div>
            <h3 className="text-base font-semibold">Active Training Minutes</h3>
            <p className="text-xs text-[#707784]">
              Daily total across structured workouts and logged activities
            </p>
          </div>
          <div className="h-64 w-full min-w-0">
            {dailyTrendData.every((d) => d.minutes === 0) ? (
              <EmptyState
                title="No activity minutes recorded yet"
                description="Log an activity or complete a workout to populate your duration trend."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%" minHeight={240}>
                <BarChart data={dailyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={34} />
                  <Tooltip />
                  <Bar
                    dataKey="minutes"
                    name="Minutes"
                    fill="#E84D27"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5 sm:p-6 space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-base font-semibold">Strength Load Progression</h3>
              <p className="text-xs text-[#707784]">
                Top working load ({weightUnitLabel(unitSystem)}) across sessions
              </p>
            </div>
            {weightedExercises.length > 0 && (
              <Select
                aria-label="Select exercise for progression chart"
                value={activeExId}
                onChange={(e) => setSelectedExId(e.target.value)}
                className="w-44 shrink-0"
              >
                {weightedExercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}
                  </option>
                ))}
              </Select>
            )}
          </div>
          <div className="h-64 w-full min-w-0">
            {strengthProgressionData.length < 2 ? (
              <EmptyState
                title="Insufficient strength data for trend"
                description="Log at least two weighted sessions for an exercise to visualize load progression."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%" minHeight={240}>
                <LineChart data={strengthProgressionData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={36} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="maxWeight"
                    name={`Top Load (${weightUnitLabel(unitSystem)})`}
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Personal Fitness Goals */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Personal Fitness Goals</h3>
            <p className="text-xs text-[#707784]">
              Automatically tracked against your workouts and logged activities
            </p>
          </div>
          <Button size="sm" onClick={() => setGoalModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Goal
          </Button>
        </div>

        {goals.length === 0 ? (
          <EmptyState
            title="No active fitness goals"
            description="Create a weekly workout target, distance goal, or consistency milestone."
            actionLabel="Create Goal"
            onAction={() => setGoalModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {goals.map((goal) => {
              const prog = calculateGoalProgress(goal, sessionLogs, activities);
              const displayUnit =
                goal.metricType === 'distance_km' && unitSystem === 'imperial'
                  ? formatDistance(prog.current, 'imperial')
                  : `${prog.current} / ${prog.target} ${goal.unit}`;

              return (
                <Card key={goal.id} className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#707784]">
                      <span className="capitalize">{goal.period} Goal</span>
                      <span className="capitalize">{goal.status}</span>
                    </div>
                    <h4 className="text-base font-semibold">{goal.title}</h4>
                    {goal.description && (
                      <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4]">
                        {goal.description}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                      <span>{displayUnit}</span>
                      <span>{prog.percent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#EFEFEA] dark:bg-[#1B1F26] overflow-hidden">
                      <div
                        className="h-full bg-[#10B981]"
                        style={{ width: `${prog.percent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-[#E4E4DF] dark:border-[#232832]">
                      <button
                        type="button"
                        aria-label={goal.status === 'paused' ? 'Resume goal' : 'Pause goal'}
                        onClick={() =>
                          saveGoal({
                            ...goal,
                            status: goal.status === 'paused' ? 'active' : 'paused',
                            updatedAt: new Date().toISOString(),
                          })
                        }
                        className="p-1.5 rounded-lg text-[#707784] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer"
                      >
                        {goal.status === 'paused' ? (
                          <Play className="w-3.5 h-3.5" />
                        ) : (
                          <Pause className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label="Mark goal complete"
                        onClick={() =>
                          saveGoal({
                            ...goal,
                            status: 'completed',
                            updatedAt: new Date().toISOString(),
                          })
                        }
                        className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete goal"
                        onClick={() => deleteGoal(goal.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Personal Records & Workout History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-5 sm:p-6 space-y-4">
          <h3 className="text-base font-semibold">Personal Records</h3>
          {personalRecords.length === 0 ? (
            <p className="text-xs text-[#707784]">
              Complete weighted or rep-based sets in Live Workout to establish records.
            </p>
          ) : (
            <div className="divide-y divide-[#E4E4DF] dark:divide-[#232832]">
              {personalRecords.map((pr) => (
                <div
                  key={pr.name}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium truncate">{pr.name}</p>
                    <p className="text-xs text-[#707784]">{formatReadableDate(pr.date)}</p>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums shrink-0">
                    {pr.maxKg > 0
                      ? `${formatWeight(pr.maxKg, unitSystem)} × ${pr.bestReps}`
                      : `${pr.bestReps} reps`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4">
          <h3 className="text-base font-semibold">
            Workout History ({sessionLogs.length})
          </h3>
          {sessionLogs.length === 0 ? (
            <EmptyState
              title="No completed workout sessions yet"
              description="Start any workout to record duration, sets, reps, and volume."
            />
          ) : (
            <div className="divide-y divide-[#E4E4DF] dark:divide-[#232832] max-h-80 overflow-y-auto">
              {sessionLogs.map((log) => (
                <div
                  key={log.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-[#707784]">
                      {formatReadableDate(toLocalDateKey(new Date(log.completedAt)))} ·{' '}
                      {log.category}
                      {log.isDemoData ? ' · Demo Data' : ''}
                    </p>
                    <p className="text-sm font-semibold truncate">{log.workoutTitle}</p>
                    {log.notes && (
                      <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4] truncate">
                        {log.notes}
                      </p>
                    )}
                  </div>
                  <div className="text-right font-mono text-xs tabular-nums shrink-0">
                    <p className="font-semibold">{formatDurationClock(log.durationSec)}</p>
                    <p className="text-[#707784]">
                      {log.totalSetsCompleted} sets ·{' '}
                      {formatWeight(log.totalVolumeKg, unitSystem)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Achievements */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Training Milestones</h3>
          <p className="text-xs text-[#707784]">
            Earned strictly from verified workout logs, active days, and program completions
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((ach) => (
            <Card
              key={ach.id}
              className={`p-4 space-y-2 ${ach.unlocked ? '' : 'opacity-65'}`}
            >
              <div className="flex items-center justify-between">
                <Award
                  className={`w-5 h-5 ${
                    ach.unlocked ? 'text-[#E84D27]' : 'text-[#707784]'
                  }`}
                />
                <span className="text-[11px] font-mono tabular-nums text-[#707784]">
                  {ach.progressCurrent}/{ach.progressTarget}
                </span>
              </div>
              <h4 className="text-sm font-semibold">{ach.title}</h4>
              <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4]">
                {ach.description}
              </p>
              <p className="text-[11px] text-[#707784] pt-1">
                {ach.unlocked ? 'Unlocked' : ach.criteria}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* New Goal Modal */}
      <Modal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title="Create Personal Fitness Goal"
      >
        <form onSubmit={handleSubmit(onCreateGoal)} className="space-y-4">
          <Input
            label="Goal Title"
            placeholder="e.g. Complete 3 strength sessions weekly"
            error={errors.title?.message}
            {...register('title')}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select label="Metric" {...register('metricType')}>
              <option value="workouts_per_week">Workouts / Week</option>
              <option value="total_sessions">Total Sessions</option>
              <option value="active_minutes">Active Minutes</option>
              <option value="distance_km">Distance (km)</option>
              <option value="consistency_days">Active Days</option>
            </Select>
            <Input
              label="Target Value"
              type="number"
              min={1}
              error={errors.targetValue?.message}
              {...register('targetValue')}
            />
            <Select label="Period" {...register('period')}>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="custom">Custom</option>
            </Select>
          </div>
          <Textarea
            label="Description"
            rows={2}
            placeholder="Why this target matters..."
            {...register('description')}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setGoalModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Goal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
