import type { DataRepositoryContainer } from '../repositories/interfaces';
import { toLocalDateKey } from '../utils/date';

export async function exportUserFitnessDataJson(repo: DataRepositoryContainer): Promise<string> {
  const [
    profile,
    customWorkouts,
    sessionLogs,
    enrollments,
    activities,
    goals,
    scheduleEvents,
    nutritionEntries,
    wellnessEntries,
    favoriteExerciseIds,
  ] = await Promise.all([
    repo.profile.getProfile(),
    repo.workouts.listTemplates().then((list) => list.filter((w) => w.isCustom)),
    repo.workouts.listSessionLogs(),
    repo.programs.listEnrollments(),
    repo.activities.listActivities(),
    repo.goals.listGoals(),
    repo.schedule.listEvents(),
    repo.nutrition.listNutritionEntries(),
    repo.nutrition.listWellnessEntries(),
    repo.exercises.getFavoriteIds(),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'Kineta Digital Fitness Ecosystem',
    schemaVersion: 1,
    data: {
      profile,
      favoriteExerciseIds,
      customWorkouts,
      sessionLogs,
      enrollments,
      activities,
      goals,
      scheduleEvents,
      nutritionEntries,
      wellnessEntries,
    },
  };

  return JSON.stringify(payload, null, 2);
}

export function triggerFileDownload(filename: string, content: string, mimeType = 'application/json'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildExportFilename(): string {
  return `kineta-fitness-export-${toLocalDateKey()}.json`;
}
