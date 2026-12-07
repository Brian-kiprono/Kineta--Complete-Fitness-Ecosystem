import { Edit3, Library, Play, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DIFFICULTY_LEVELS } from '../config/constants';
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  SegmentedTabs,
  Select,
} from '../components/ui/Primitives';
import { WorkoutBuilderModal } from '../components/workout/WorkoutBuilderModal';
import { useAppStore } from '../stores/useAppStore';
import type { WorkoutTemplate } from '../types/domain';

export function WorkoutsPage() {
  const workoutTemplates = useAppStore((s) => s.workoutTemplates);
  const exercises = useAppStore((s) => s.exercises);
  const startWorkout = useAppStore((s) => s.startWorkout);
  const deleteCustomWorkout = useAppStore((s) => s.deleteCustomWorkout);
  const setActiveRoute = useAppStore((s) => s.setActiveRoute);

  const [tab, setTab] = useState<'all' | 'custom' | 'curated'>('all');
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<WorkoutTemplate | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkoutTemplate | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workoutTemplates.filter((w) => {
      if (tab === 'custom' && !w.isCustom) return false;
      if (tab === 'curated' && w.isCustom) return false;
      if (difficulty !== 'All' && w.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        w.targetMuscles.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [workoutTemplates, tab, search, difficulty]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6]">
            Workouts & Custom Builder
          </h2>
          <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
            Launch guided workouts with live timers or assemble your own sequence from the exercise library.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="secondary" onClick={() => setActiveRoute('exercises')}>
            <Library className="w-4 h-4" />
            Exercise Library
          </Button>
          <Button
            onClick={() => {
              setEditingWorkout(null);
              setBuilderOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            Create Workout
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SegmentedTabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'all', label: `All (${workoutTemplates.length})` },
            {
              value: 'custom',
              label: `My Custom (${workoutTemplates.filter((w) => w.isCustom).length})`,
            },
            {
              value: 'curated',
              label: `Curated (${workoutTemplates.filter((w) => !w.isCustom).length})`,
            },
          ]}
        />

        <div className="flex items-center gap-2.5 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#707784] absolute left-3.5 top-3.5 pointer-events-none" />
            <Input
              aria-label="Search workouts"
              placeholder="Search workouts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            aria-label="Filter difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-36"
          >
            <option value="All">All Levels</option>
            {DIFFICULTY_LEVELS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={tab === 'custom' ? 'No custom workouts yet' : 'No workouts match your filter'}
          description={
            tab === 'custom'
              ? 'Create a custom workout with your preferred exercises, sets, reps, and rest intervals.'
              : 'Try clearing your search or level filter.'
          }
          actionLabel={tab === 'custom' ? 'Create Custom Workout' : 'Reset Filters'}
          onAction={() => {
            if (tab === 'custom') {
              setEditingWorkout(null);
              setBuilderOpen(true);
            } else {
              setSearch('');
              setDifficulty('All');
              setTab('all');
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((wk) => (
            <Card key={wk.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#707784] dark:text-[#7C8492]">
                  <span>
                    {wk.category}
                    {wk.isCustom ? ' · Custom' : ''}
                  </span>
                  <span className="font-mono tabular-nums">{wk.estimatedMinutes} min</span>
                </div>
                <h3 className="text-lg font-bold text-[#111317] dark:text-[#F3F4F6]">
                  {wk.title}
                </h3>
                <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4] leading-relaxed">
                  {wk.description}
                </p>

                <div className="pt-2 space-y-1 text-xs text-[#707784] dark:text-[#7C8492]">
                  {wk.exercises.slice(0, 4).map((item) => {
                    const ex = exercises.find((e) => e.id === item.exerciseId);
                    return (
                      <div key={item.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">{ex?.name ?? item.exerciseId}</span>
                        <span className="font-mono tabular-nums shrink-0">
                          {item.sets} ×{' '}
                          {item.durationSec ? `${item.durationSec}s` : `${item.reps ?? 10}`}
                        </span>
                      </div>
                    );
                  })}
                  {wk.exercises.length > 4 && (
                    <p className="text-[11px] text-[#707784]">
                      +{wk.exercises.length - 4} more exercises
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E4E4DF] dark:border-[#232832] flex items-center justify-between gap-2">
                <span className="text-xs text-[#707784] dark:text-[#7C8492]">
                  {wk.difficulty}
                </span>
                <div className="flex items-center gap-1.5">
                  {wk.isCustom && (
                    <>
                      <button
                        type="button"
                        aria-label={`Edit ${wk.title}`}
                        onClick={() => {
                          setEditingWorkout(wk);
                          setBuilderOpen(true);
                        }}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#4B515C] hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${wk.title}`}
                        onClick={() => setDeleteTarget(wk)}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <Button size="sm" onClick={() => startWorkout(wk)}>
                    <Play className="w-3.5 h-3.5" />
                    Start
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <WorkoutBuilderModal
        open={builderOpen}
        onClose={() => {
          setBuilderOpen(false);
          setEditingWorkout(null);
        }}
        editingWorkout={editingWorkout}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Custom Workout?"
        message={`"${deleteTarget?.title ?? ''}" will be removed from your saved workouts. Existing completed logs remain intact.`}
        confirmLabel="Delete"
        danger
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteCustomWorkout(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
