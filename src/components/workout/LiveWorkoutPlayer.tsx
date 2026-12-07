import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  SkipForward,
  Square,
  Timer,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MET_ESTIMATES, REFERENCE_BODY_WEIGHT_KG } from '../../config/constants';
import { useAppStore } from '../../stores/useAppStore';
import type { ActiveWorkoutDraft, WorkoutSessionLog } from '../../types/domain';
import { calculateElapsedMs, formatDurationClock } from '../../utils/timers';
import {
  formatWeight,
  fromDisplayWeightToKg,
  toDisplayWeightValue,
  weightUnitLabel,
} from '../../utils/units';
import { Button, Card, ConfirmDialog, Textarea } from '../ui/Primitives';
import { ExerciseIllustration } from '../visuals/ExerciseIllustration';

export function LiveWorkoutPlayer() {
  const isOpen = useAppStore((s) => s.isLivePlayerOpen);
  const setLivePlayerOpen = useAppStore((s) => s.setLivePlayerOpen);
  const activeDraft = useAppStore((s) => s.activeDraft);
  const workoutTemplates = useAppStore((s) => s.workoutTemplates);
  const exercisesCatalog = useAppStore((s) => s.exercises);
  const profile = useAppStore((s) => s.profile);
  const updateActiveDraft = useAppStore((s) => s.updateActiveDraft);
  const finishActiveWorkout = useAppStore((s) => s.finishActiveWorkout);
  const abandonActiveWorkout = useAppStore((s) => s.abandonActiveWorkout);

  const unitSystem = profile?.unitSystem ?? 'metric';

  const [elapsedSec, setElapsedSec] = useState(0);
  const [restSecLeft, setRestSecLeft] = useState(0);
  const [timedExSecLeft, setTimedExSecLeft] = useState<number | null>(null);
  const [timedExRunning, setTimedExRunning] = useState(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [sessionNotes, setSessionNotes] = useState('');
  const [completedSummary, setCompletedSummary] = useState<WorkoutSessionLog | null>(null);

  const draftRef = useRef<ActiveWorkoutDraft | null>(activeDraft);
  draftRef.current = activeDraft;

  const template = useMemo(
    () =>
      activeDraft
        ? workoutTemplates.find((t) => t.id === activeDraft.workoutTemplateId) ?? null
        : null,
    [activeDraft, workoutTemplates],
  );

  // Synchronize initial clock & rest state when draft opens
  useEffect(() => {
    if (!isOpen || !activeDraft) return;
    setElapsedSec(
      Math.floor(
        calculateElapsedMs(
          activeDraft.accumulatedElapsedMs,
          activeDraft.isPaused,
          activeDraft.lastResumedEpochMs,
        ) / 1000,
      ),
    );
    setRestSecLeft(activeDraft.isResting ? activeDraft.restRemainingSec : 0);
    setSessionNotes(activeDraft.notes || '');
  }, [isOpen, activeDraft?.id]);

  // Reset timed exercise countdown when changing exercise or set
  const currentExerciseIdx = activeDraft?.currentExerciseIndex ?? 0;
  const currentSetIdx = activeDraft?.currentSetIndex ?? 0;
  const currentTemplateItem = template?.exercises[currentExerciseIdx];

  useEffect(() => {
    if (!isOpen || !currentTemplateItem) {
      setTimedExSecLeft(null);
      setTimedExRunning(false);
      return;
    }
    if (currentTemplateItem.durationSec && currentTemplateItem.durationSec > 0) {
      setTimedExSecLeft(currentTemplateItem.durationSec);
      setTimedExRunning(false);
    } else {
      setTimedExSecLeft(null);
      setTimedExRunning(false);
    }
  }, [isOpen, currentExerciseIdx, currentSetIdx, currentTemplateItem?.durationSec]);

  // Master 1-second tick loop (strict cleanup prevents duplicate intervals)
  useEffect(() => {
    if (!isOpen || !activeDraft || completedSummary) return;

    const timerId = window.setInterval(() => {
      const current = draftRef.current;
      if (!current) return;

      const ms = calculateElapsedMs(
        current.accumulatedElapsedMs,
        current.isPaused,
        current.lastResumedEpochMs,
      );
      setElapsedSec(Math.floor(ms / 1000));

      if (!current.isPaused) {
        setRestSecLeft((prev) => (prev > 0 ? prev - 1 : 0));
        if (timedExRunning) {
          setTimedExSecLeft((prev) => {
            if (prev === null) return null;
            if (prev <= 1) {
              setTimedExRunning(false);
              return 0;
            }
            return prev - 1;
          });
        }
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isOpen, activeDraft?.id, completedSummary, timedExRunning]);

  if (!isOpen) return null;

  // Post-Workout Summary View
  if (completedSummary) {
    const durationMin = Math.max(1, Math.round(completedSummary.durationSec / 60));
    const estKcal = Math.round(
      (MET_ESTIMATES.Workout * 3.5 * REFERENCE_BODY_WEIGHT_KG * durationMin) / 200,
    );

    return (
      <div
        className="fixed inset-0 z-50 bg-[#F7F7F5] dark:bg-[#0B0D10] overflow-y-auto p-4 sm:p-8 flex items-center justify-center"
        role="dialog"
        aria-modal="true"
        aria-label="Workout Summary"
      >
        <Card className="max-w-2xl w-full p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {completedSummary.completionStatus === 'completed'
                  ? 'Workout Completed'
                  : 'Partial Session Saved'}
              </p>
              <h2 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6] mt-1">
                {completedSummary.workoutTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setCompletedSummary(null);
                setLivePlayerOpen(false);
              }}
              aria-label="Close summary"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#E4E4DF] dark:border-[#232832]">
            <div>
              <span className="text-xs text-[#707784] dark:text-[#7C8492]">Duration</span>
              <p className="text-xl font-bold font-mono tabular-nums mt-0.5">
                {formatDurationClock(completedSummary.durationSec)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#707784] dark:text-[#7C8492]">Sets Done</span>
              <p className="text-xl font-bold font-mono tabular-nums mt-0.5">
                {completedSummary.totalSetsCompleted}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#707784] dark:text-[#7C8492]">Total Reps</span>
              <p className="text-xl font-bold font-mono tabular-nums mt-0.5">
                {completedSummary.totalRepsCompleted}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#707784] dark:text-[#7C8492]">Volume</span>
              <p className="text-xl font-bold font-mono tabular-nums mt-0.5">
                {formatWeight(completedSummary.totalVolumeKg, unitSystem)}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#111317] dark:text-[#F3F4F6]">
              Exercise Breakdown
            </h3>
            <div className="divide-y divide-[#E4E4DF] dark:divide-[#232832]">
              {completedSummary.exercises.map((ex) => {
                const doneSets = ex.sets.filter((s) => s.completed);
                return (
                  <div
                    key={ex.exerciseId}
                    className="py-2.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <span className="font-medium text-[#111317] dark:text-[#F3F4F6]">
                      {ex.exerciseName}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#707784] dark:text-[#7C8492]">
                      {ex.skipped
                        ? 'Skipped'
                        : `${doneSets.length}/${ex.sets.length} sets`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-[#707784] dark:text-[#7C8492] leading-relaxed">
            Estimated energy expenditure (~{estKcal} kcal) is a rough MET-based formula
            estimate (5.5 MET · 70 kg reference adult) and not a wearable sensor reading.
          </p>

          <div className="flex justify-end">
            <Button
              size="lg"
              onClick={() => {
                setCompletedSummary(null);
                setLivePlayerOpen(false);
              }}
            >
              Done
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!activeDraft) return null;

  const currentLog = activeDraft.logs[activeDraft.currentExerciseIndex];
  const exerciseMeta = exercisesCatalog.find((e) => e.id === currentLog?.exerciseId);
  const currentSet = currentLog?.sets[activeDraft.currentSetIndex];

  const totalSetsInWorkout = activeDraft.logs.reduce((sum, l) => sum + l.sets.length, 0);
  const completedSetsSoFar = activeDraft.logs.reduce(
    (sum, l) => sum + l.sets.filter((s) => s.completed).length,
    0,
  );
  const progressPercent =
    totalSetsInWorkout > 0 ? Math.round((completedSetsSoFar / totalSetsInWorkout) * 100) : 0;

  const togglePause = async () => {
    const now = Date.now();
    if (activeDraft.isPaused) {
      await updateActiveDraft({
        ...activeDraft,
        isPaused: false,
        lastResumedEpochMs: now,
      });
    } else {
      const accumulated = calculateElapsedMs(
        activeDraft.accumulatedElapsedMs,
        false,
        activeDraft.lastResumedEpochMs,
        now,
      );
      await updateActiveDraft({
        ...activeDraft,
        isPaused: true,
        accumulatedElapsedMs: accumulated,
        lastResumedEpochMs: null,
      });
    }
  };

  const updateCurrentSetField = async (patch: { reps?: number; weightKg?: number }) => {
    if (!currentLog || !currentSet) return;
    const nextLogs = activeDraft.logs.map((ex, eIdx) => {
      if (eIdx !== activeDraft.currentExerciseIndex) return ex;
      return {
        ...ex,
        sets: ex.sets.map((s, sIdx) =>
          sIdx === activeDraft.currentSetIndex ? { ...s, ...patch } : s,
        ),
      };
    });
    await updateActiveDraft({ ...activeDraft, logs: nextLogs });
  };

  const completeCurrentSet = async () => {
    if (!currentLog || !currentSet) return;
    const nextLogs = activeDraft.logs.map((ex, eIdx) => {
      if (eIdx !== activeDraft.currentExerciseIndex) return ex;
      return {
        ...ex,
        sets: ex.sets.map((s, sIdx) =>
          sIdx === activeDraft.currentSetIndex
            ? { ...s, completed: true, durationSec: currentTemplateItem?.durationSec }
            : s,
        ),
      };
    });

    const hasMoreSetsInExercise = activeDraft.currentSetIndex + 1 < currentLog.sets.length;
    const hasMoreExercises =
      activeDraft.currentExerciseIndex + 1 < activeDraft.logs.length;

    const restDuration = currentTemplateItem?.restSec ?? 45;

    if (hasMoreSetsInExercise) {
      setRestSecLeft(restDuration);
      await updateActiveDraft({
        ...activeDraft,
        logs: nextLogs,
        currentSetIndex: activeDraft.currentSetIndex + 1,
        restRemainingSec: restDuration,
        isResting: restDuration > 0,
      });
    } else if (hasMoreExercises) {
      setRestSecLeft(restDuration);
      await updateActiveDraft({
        ...activeDraft,
        logs: nextLogs,
        currentExerciseIndex: activeDraft.currentExerciseIndex + 1,
        currentSetIndex: 0,
        restRemainingSec: restDuration,
        isResting: restDuration > 0,
      });
    } else {
      // All sets in final exercise completed! Finish automatically.
      const finalDraft = { ...activeDraft, logs: nextLogs };
      const totalSec = Math.floor(
        calculateElapsedMs(
          finalDraft.accumulatedElapsedMs,
          finalDraft.isPaused,
          finalDraft.lastResumedEpochMs,
        ) / 1000,
      );
      const summary = await finishActiveWorkout(
        finalDraft,
        totalSec,
        'completed',
        sessionNotes,
      );
      setCompletedSummary(summary);
    }
  };

  const goToExercise = async (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= activeDraft.logs.length) return;
    setRestSecLeft(0);
    await updateActiveDraft({
      ...activeDraft,
      currentExerciseIndex: nextIdx,
      currentSetIndex: 0,
      isResting: false,
      restRemainingSec: 0,
    });
  };

  const skipCurrentExercise = async () => {
    const nextLogs = activeDraft.logs.map((ex, idx) =>
      idx === activeDraft.currentExerciseIndex ? { ...ex, skipped: true } : ex,
    );
    const hasNext = activeDraft.currentExerciseIndex + 1 < activeDraft.logs.length;
    if (hasNext) {
      await updateActiveDraft({
        ...activeDraft,
        logs: nextLogs,
        currentExerciseIndex: activeDraft.currentExerciseIndex + 1,
        currentSetIndex: 0,
        isResting: false,
        restRemainingSec: 0,
      });
      setRestSecLeft(0);
    } else {
      setConfirmEndOpen(true);
    }
  };

  const handleFinishEarlyOrComplete = async () => {
    setConfirmEndOpen(false);
    const totalSec = Math.floor(
      calculateElapsedMs(
        activeDraft.accumulatedElapsedMs,
        activeDraft.isPaused,
        activeDraft.lastResumedEpochMs,
      ) / 1000,
    );
    const allDone = completedSetsSoFar >= totalSetsInWorkout && totalSetsInWorkout > 0;
    const summary = await finishActiveWorkout(
      activeDraft,
      totalSec,
      allDone ? 'completed' : 'partial',
      sessionNotes,
    );
    setCompletedSummary(summary);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#F7F7F5] dark:bg-[#0B0D10] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`Live workout: ${activeDraft.workoutTitle}`}
    >
      {/* Top Bar */}
      <header className="h-14 px-4 sm:px-6 border-b border-[#E4E4DF] dark:border-[#232832] bg-white dark:bg-[#13161B] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setLivePlayerOpen(false)}
            aria-label="Minimize live workout"
            className="min-h-[40px] px-3 rounded-xl text-xs font-medium bg-[#EFEFEA] dark:bg-[#1B1F26] text-[#111317] dark:text-[#F3F4F6] cursor-pointer whitespace-nowrap"
          >
            Minimize
          </button>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{activeDraft.workoutTitle}</p>
            <p className="text-[11px] text-[#707784] dark:text-[#7C8492] font-mono tabular-nums">
              Exercise {activeDraft.currentExerciseIndex + 1} of {activeDraft.logs.length} ·{' '}
              {progressPercent}% complete
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="px-3 py-1.5 rounded-xl bg-[#111317] dark:bg-[#1B1F26] text-white font-mono text-sm font-semibold tabular-nums"
            aria-label="Elapsed workout time"
          >
            {formatDurationClock(elapsedSec)}
          </span>
          <button
            type="button"
            onClick={togglePause}
            aria-label={activeDraft.isPaused ? 'Resume timer' : 'Pause timer'}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E4E4DF] dark:border-[#232832] bg-white dark:bg-[#13161B] cursor-pointer"
          >
            {activeDraft.isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Progress Hairline */}
      <div className="h-1 bg-[#E4E4DF] dark:bg-[#232832] w-full shrink-0">
        <div
          className="h-full bg-[#E84D27] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Training Workspace */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Demonstration & Form Cues */}
          <div className="lg:col-span-6 space-y-4">
            <Card className="p-5 space-y-4">
              {exerciseMeta && (
                <ExerciseIllustration
                  pattern={exerciseMeta.illustration}
                  className="w-full h-48 sm:h-56"
                />
              )}
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#707784] dark:text-[#7C8492]">
                  <span>{exerciseMeta?.category ?? 'Training'}</span>
                  <span>{exerciseMeta?.equipment.join(', ')}</span>
                </div>
                <h2 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6] mt-1">
                  {currentLog?.exerciseName}
                </h2>
                <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
                  {exerciseMeta?.description}
                </p>
              </div>

              {exerciseMeta && (
                <div className="pt-3 border-t border-[#E4E4DF] dark:border-[#232832] space-y-2">
                  <h3 className="text-xs font-semibold text-[#111317] dark:text-[#F3F4F6]">
                    Key Execution Cues
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#4B515C] dark:text-[#B4BAC4] list-disc pl-4">
                    {exerciseMeta.instructions.slice(0, 3).map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          </div>

          {/* Right: Active Set Logger, Rest Timer & Controls */}
          <div className="lg:col-span-6 space-y-4">
            {/* Rest Timer Banner when resting */}
            {restSecLeft > 0 && (
              <Card className="p-5 bg-[#111317] dark:bg-[#1B1F26] text-white border-[#232832]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-white/70">Rest Interval</p>
                    <p className="text-3xl font-bold font-mono tabular-nums mt-0.5">
                      {formatDurationClock(restSecLeft)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setRestSecLeft((s) => s + 15)}
                    >
                      +15s
                    </Button>
                    <Button size="sm" onClick={() => setRestSecLeft(0)}>
                      Skip Rest
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Current Set Target Card */}
            <Card className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-[#707784] dark:text-[#7C8492]">
                    Active Set
                  </span>
                  <h3 className="text-xl font-bold font-mono tabular-nums text-[#111317] dark:text-[#F3F4F6]">
                    Set {activeDraft.currentSetIndex + 1} of {currentLog?.sets.length ?? 1}
                  </h3>
                </div>
                {activeDraft.isPaused && (
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    Session Paused
                  </span>
                )}
              </div>

              {/* Timed Exercise Countdown OR Reps + Weight Controls */}
              {timedExSecLeft !== null ? (
                <div className="p-4 rounded-xl bg-[#EFEFEA] dark:bg-[#1B1F26] flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-[#707784] dark:text-[#7C8492]">
                      Interval Countdown
                    </span>
                    <p className="text-3xl font-bold font-mono tabular-nums text-[#111317] dark:text-[#F3F4F6]">
                      {formatDurationClock(timedExSecLeft)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setTimedExRunning((r) => !r)}
                    >
                      <Timer className="w-4 h-4" />
                      {timedExRunning ? 'Pause' : 'Start Timer'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="live-reps-input"
                      className="block text-xs font-medium text-[#4B515C] dark:text-[#B4BAC4] mb-1.5"
                    >
                      Target Reps
                    </label>
                    <input
                      id="live-reps-input"
                      type="number"
                      min={1}
                      max={200}
                      value={currentSet?.reps ?? 10}
                      onChange={(e) =>
                        updateCurrentSetField({ reps: Math.max(1, Number(e.target.value) || 1) })
                      }
                      className="w-full h-12 px-3.5 rounded-xl text-lg font-mono font-semibold tabular-nums bg-white dark:bg-[#0B0D10] border border-[#E4E4DF] dark:border-[#232832]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="live-weight-input"
                      className="block text-xs font-medium text-[#4B515C] dark:text-[#B4BAC4] mb-1.5"
                    >
                      Load ({weightUnitLabel(unitSystem)})
                    </label>
                    <input
                      id="live-weight-input"
                      type="number"
                      min={0}
                      step="0.5"
                      value={
                        currentSet?.weightKg
                          ? toDisplayWeightValue(currentSet.weightKg, unitSystem)
                          : 0
                      }
                      onChange={(e) =>
                        updateCurrentSetField({
                          weightKg: fromDisplayWeightToKg(
                            Math.max(0, Number(e.target.value) || 0),
                            unitSystem,
                          ),
                        })
                      }
                      className="w-full h-12 px-3.5 rounded-xl text-lg font-mono font-semibold tabular-nums bg-white dark:bg-[#0B0D10] border border-[#E4E4DF] dark:border-[#232832]"
                    />
                  </div>
                </div>
              )}

              {/* Primary Complete Set Button */}
              <Button size="lg" className="w-full" onClick={completeCurrentSet}>
                <Check className="w-5 h-5" />
                Complete Set {activeDraft.currentSetIndex + 1}
              </Button>

              {/* Exercise Navigation Controls */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E4E4DF] dark:border-[#232832]">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={activeDraft.currentExerciseIndex === 0}
                  onClick={() => goToExercise(activeDraft.currentExerciseIndex - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </Button>
                <Button variant="ghost" size="sm" onClick={skipCurrentExercise}>
                  <SkipForward className="w-4 h-4" />
                  Skip Exercise
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={activeDraft.currentExerciseIndex >= activeDraft.logs.length - 1}
                  onClick={() => goToExercise(activeDraft.currentExerciseIndex + 1)}
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </Card>

            {/* Session Queue & Notes */}
            <Card className="p-5 space-y-4">
              <h3 className="text-sm font-semibold text-[#111317] dark:text-[#F3F4F6]">
                Session Sequence
              </h3>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {activeDraft.logs.map((ex, idx) => {
                  const doneCount = ex.sets.filter((s) => s.completed).length;
                  const active = idx === activeDraft.currentExerciseIndex;
                  return (
                    <button
                      key={`${ex.exerciseId}-${idx}`}
                      type="button"
                      onClick={() => goToExercise(idx)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EFEFEA] dark:bg-[#1B1F26] font-semibold text-[#111317] dark:text-[#F3F4F6]'
                          : 'text-[#4B515C] dark:text-[#B4BAC4] hover:bg-[#F7F7F5] dark:hover:bg-[#1B1F26]/50'
                      }`}
                    >
                      <span className="truncate">
                        {idx + 1}. {ex.exerciseName}
                      </span>
                      <span className="font-mono tabular-nums shrink-0">
                        {ex.skipped ? 'Skipped' : `${doneCount}/${ex.sets.length}`}
                      </span>
                    </button>
                  );
                })}
              </div>

              <Textarea
                label="Session Notes"
                rows={2}
                placeholder="How did the weights or pacing feel?"
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
              />

              <div className="flex items-center justify-between gap-3 pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDiscardOpen(true)}
                  className="text-red-600 dark:text-red-400"
                >
                  Discard
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setConfirmEndOpen(true)}>
                  <Square className="w-3.5 h-3.5" />
                  End & Save Workout
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmEndOpen}
        title="Finish Workout?"
        message="Your completed sets, repetitions, and elapsed duration will be saved to your training log."
        confirmLabel="Save Workout"
        onConfirm={handleFinishEarlyOrComplete}
        onCancel={() => setConfirmEndOpen(false)}
      />

      <ConfirmDialog
        open={confirmDiscardOpen}
        title="Discard Active Session?"
        message="This will clear the current in-progress workout without logging it."
        confirmLabel="Discard Session"
        danger
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          abandonActiveWorkout();
        }}
        onCancel={() => setConfirmDiscardOpen(false)}
      />
    </div>
  );
}
