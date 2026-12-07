import type {
  ProgramEnrollment,
  ScheduleEvent,
  UserProfile,
  WorkoutProgram,
  WorkoutSessionLog,
  WorkoutTemplate,
} from '../types/domain';
import { toLocalDateKey } from '../utils/date';

export interface RecommendedWorkout {
  workout: WorkoutTemplate;
  reason: string;
  programContext?: { programId: string; programTitle: string; sessionId: string; sessionTitle: string };
}

export function getTodaysAndRecommendedWorkouts(
  profile: UserProfile,
  templates: WorkoutTemplate[],
  sessionLogs: WorkoutSessionLog[],
  enrollments: ProgramEnrollment[],
  programs: WorkoutProgram[],
  scheduleEvents: ScheduleEvent[],
): { todayPick: RecommendedWorkout | null; recommendations: RecommendedWorkout[] } {
  const today = toLocalDateKey();

  // 1. Check if there's an uncompleted scheduled workout for today
  const todayScheduled = scheduleEvents.find(
    (ev) => ev.date === today && ev.status === 'scheduled' && ev.type !== 'rest_day',
  );

  let todayPick: RecommendedWorkout | null = null;
  if (todayScheduled?.workoutTemplateId) {
    const tpl = templates.find((t) => t.id === todayScheduled.workoutTemplateId);
    if (tpl) {
      const prog = programs.find((p) => p.id === todayScheduled.programId);
      const session = prog?.sessions.find((s) => s.id === todayScheduled.programSessionId);
      todayPick = {
        workout: tpl,
        reason: prog
          ? `Scheduled today at ${todayScheduled.timeOfDay} for ${prog.title}`
          : `Scheduled on your calendar today at ${todayScheduled.timeOfDay}`,
        programContext:
          prog && session
            ? {
                programId: prog.id,
                programTitle: prog.title,
                sessionId: session.id,
                sessionTitle: session.title,
              }
            : undefined,
      };
    }
  }

  // 2. Otherwise check next uncompleted session in an active enrolled program
  if (!todayPick) {
    const activeEnr = enrollments.find((e) => e.status === 'active');
    if (activeEnr) {
      const prog = programs.find((p) => p.id === activeEnr.programId);
      const nextSession = prog?.sessions.find(
        (s) => !activeEnr.completedSessionIds.includes(s.id),
      );
      if (prog && nextSession) {
        const tpl = templates.find((t) => t.id === nextSession.workoutTemplateId);
        if (tpl) {
          todayPick = {
            workout: tpl,
            reason: `Next session in ${prog.title} (${nextSession.title})`,
            programContext: {
              programId: prog.id,
              programTitle: prog.title,
              sessionId: nextSession.id,
              sessionTitle: nextSession.title,
            },
          };
        }
      }
    }
  }

  // 3. Score templates based on user profile & recent history
  const recentTemplateIds = new Set(sessionLogs.slice(0, 2).map((l) => l.workoutTemplateId));
  const scored = templates
    .map((workout) => {
      let score = 0;
      const reasons: string[] = [];

      if (workout.difficulty === profile.fitnessLevel) {
        score += 3;
        reasons.push(`matches your ${profile.fitnessLevel.toLowerCase()} level`);
      }
      if (profile.preferredWorkoutTypes.includes(workout.category)) {
        score += 3;
        reasons.push(`aligned with ${workout.category}`);
      }
      const hasAllEquip = workout.equipment.every(
        (eq) => eq === 'Bodyweight' || profile.availableEquipment.includes(eq),
      );
      if (hasAllEquip) {
        score += 2;
      } else {
        score -= 2;
      }
      if (Math.abs(workout.estimatedMinutes - profile.preferredDurationMinutes) <= 10) {
        score += 2;
        reasons.push(`fits ~${profile.preferredDurationMinutes} min target`);
      }
      if (recentTemplateIds.has(workout.id)) {
        score -= 2;
      }

      const reason =
        reasons.length > 0
          ? `Recommended because it ${reasons.slice(0, 2).join(' and ')}.`
          : 'Balanced demo recommendation from the Kineta training library.';

      return { workout, score, reason };
    })
    .sort((a, b) => b.score - a.score);

  if (!todayPick && scored.length > 0) {
    todayPick = { workout: scored[0].workout, reason: scored[0].reason };
  }

  const recommendations = scored
    .filter((item) => item.workout.id !== todayPick?.workout.id)
    .slice(0, 3)
    .map((item) => ({ workout: item.workout, reason: item.reason }));

  return { todayPick, recommendations };
}
