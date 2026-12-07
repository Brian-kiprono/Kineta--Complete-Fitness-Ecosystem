import { Heart, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DIFFICULTY_LEVELS, EQUIPMENT_TYPES, MUSCLE_GROUPS } from '../config/constants';
import {
  Button,
  Card,
  Drawer,
  EmptyState,
  Input,
  SegmentedTabs,
  Select,
} from '../components/ui/Primitives';
import { ExerciseIllustration } from '../components/visuals/ExerciseIllustration';
import { useAppStore } from '../stores/useAppStore';
import type { Exercise } from '../types/domain';

export function ExercisesPage() {
  const exercises = useAppStore((s) => s.exercises);
  const favoriteIds = useAppStore((s) => s.favoriteExerciseIds);
  const toggleFavoriteExercise = useAppStore((s) => s.toggleFavoriteExercise);

  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('All');
  const [equipmentFilter, setEquipmentFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'difficulty'>('name');
  const [scopeTab, setScopeTab] = useState<'all' | 'favorites'>('all');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const diffRank = { Beginner: 1, Intermediate: 2, Advanced: 3 };

    return exercises
      .filter((ex) => {
        if (scopeTab === 'favorites' && !favoriteIds.includes(ex.id)) return false;
        if (muscleFilter !== 'All' && ex.category !== muscleFilter) return false;
        if (
          equipmentFilter !== 'All' &&
          !ex.equipment.includes(equipmentFilter as never)
        ) {
          return false;
        }
        if (difficultyFilter !== 'All' && ex.difficulty !== difficultyFilter) return false;
        if (!q) return true;
        return (
          ex.name.toLowerCase().includes(q) ||
          ex.description.toLowerCase().includes(q) ||
          ex.targetMuscles.some((m) => m.toLowerCase().includes(q)) ||
          ex.movementPattern.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'difficulty') {
          return diffRank[a.difficulty] - diffRank[b.difficulty];
        }
        return a.name.localeCompare(b.name);
      });
  }, [
    exercises,
    favoriteIds,
    scopeTab,
    muscleFilter,
    equipmentFilter,
    difficultyFilter,
    search,
    sortBy,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6]">
            Exercise Library
          </h2>
          <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
            {exercises.length} curated movements with anatomical targets, execution cues, and safety guidance.
          </p>
        </div>

        <SegmentedTabs
          value={scopeTab}
          onChange={setScopeTab}
          tabs={[
            { value: 'all', label: `All (${exercises.length})` },
            { value: 'favorites', label: `Favorites (${favoriteIds.length})` },
          ]}
        />
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-[#707784] absolute left-3.5 top-3.5 pointer-events-none" />
          <Input
            aria-label="Search exercises"
            placeholder="Search exercises, muscles, or pattern..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Filter by muscle group"
          value={muscleFilter}
          onChange={(e) => setMuscleFilter(e.target.value)}
        >
          <option value="All">All Muscle Groups</option>
          {MUSCLE_GROUPS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by equipment"
          value={equipmentFilter}
          onChange={(e) => setEquipmentFilter(e.target.value)}
        >
          <option value="All">All Equipment</option>
          {EQUIPMENT_TYPES.map((eq) => (
            <option key={eq} value={eq}>
              {eq}
            </option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-2">
          <Select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
          >
            <option value="All">Level</option>
            {DIFFICULTY_LEVELS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Sort exercises"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'difficulty')}
          >
            <option value="name">A–Z</option>
            <option value="difficulty">Level</option>
          </Select>
        </div>
      </div>

      {/* Exercise Cards Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No exercises match these criteria"
          description="Try resetting your muscle, equipment, or favorites filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('');
            setMuscleFilter('All');
            setEquipmentFilter('All');
            setDifficultyFilter('All');
            setScopeTab('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((ex) => {
            const isFav = favoriteIds.includes(ex.id);
            return (
              <Card key={ex.id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <ExerciseIllustration pattern={ex.illustration} className="w-full h-32" />
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs text-[#707784] dark:text-[#7C8492]">
                        {ex.category} · {ex.movementPattern} · {ex.difficulty}
                      </p>
                      <h3 className="text-base font-bold text-[#111317] dark:text-[#F3F4F6] mt-0.5">
                        {ex.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteExercise(ex.id)}
                      aria-label={
                        isFav ? `Remove ${ex.name} from favorites` : `Save ${ex.name} to favorites`
                      }
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl hover:bg-[#EFEFEA] dark:hover:bg-[#1B1F26] cursor-pointer shrink-0"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav ? 'fill-[#E84D27] text-[#E84D27]' : 'text-[#707784]'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4] line-clamp-2 leading-relaxed">
                    {ex.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E4E4DF] dark:border-[#232832] flex items-center justify-between gap-2">
                  <span className="text-xs text-[#707784] dark:text-[#7C8492] truncate">
                    {ex.equipment.join(', ')}
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedExercise(ex)}
                  >
                    Details
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Exercise Detail Drawer */}
      <Drawer
        open={Boolean(selectedExercise)}
        onClose={() => setSelectedExercise(null)}
        title={selectedExercise?.name ?? ''}
        subtitle={
          selectedExercise
            ? `${selectedExercise.category} · ${selectedExercise.exerciseType} · ${selectedExercise.difficulty}`
            : ''
        }
      >
        {selectedExercise && (
          <div className="space-y-6">
            <ExerciseIllustration
              pattern={selectedExercise.illustration}
              className="w-full h-48"
            />

            <div className="flex items-center justify-between gap-3">
              <div className="text-xs text-[#707784] dark:text-[#7C8492]">
                Suggested:{' '}
                <span className="font-mono font-semibold text-[#111317] dark:text-[#F3F4F6]">
                  {selectedExercise.suggestedSets} sets ×{' '}
                  {selectedExercise.isTimed
                    ? `${selectedExercise.suggestedDurationSec}s`
                    : `${selectedExercise.suggestedReps} reps`}
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => toggleFavoriteExercise(selectedExercise.id)}
              >
                <Heart
                  className={`w-4 h-4 ${
                    favoriteIds.includes(selectedExercise.id)
                      ? 'fill-[#E84D27] text-[#E84D27]'
                      : ''
                  }`}
                />
                {favoriteIds.includes(selectedExercise.id) ? 'Saved' : 'Save Favorite'}
              </Button>
            </div>

            <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] leading-relaxed">
              {selectedExercise.description}
            </p>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F7F5] dark:bg-[#0B0D10] border border-[#E4E4DF] dark:border-[#232832] text-xs">
              <div>
                <span className="text-[#707784]">Target Muscles</span>
                <p className="font-medium mt-0.5">
                  {selectedExercise.targetMuscles.join(', ')}
                </p>
              </div>
              <div>
                <span className="text-[#707784]">Secondary Muscles</span>
                <p className="font-medium mt-0.5">
                  {selectedExercise.secondaryMuscles.join(', ')}
                </p>
              </div>
              <div>
                <span className="text-[#707784]">Equipment</span>
                <p className="font-medium mt-0.5">
                  {selectedExercise.equipment.join(', ')}
                </p>
              </div>
              <div>
                <span className="text-[#707784]">Movement Pattern</span>
                <p className="font-medium mt-0.5">{selectedExercise.movementPattern}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Step-by-Step Instructions</h3>
              <ol className="space-y-2 text-sm text-[#4B515C] dark:text-[#B4BAC4] list-decimal pl-5">
                {selectedExercise.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Safety Considerations</h3>
              <ul className="space-y-1.5 text-xs text-[#4B515C] dark:text-[#B4BAC4] list-disc pl-5">
                {selectedExercise.safetyConsiderations.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Common Mistakes to Avoid</h3>
              <ul className="space-y-1.5 text-xs text-[#4B515C] dark:text-[#B4BAC4] list-disc pl-5">
                {selectedExercise.commonMistakes.map((mistake, i) => (
                  <li key={i}>{mistake}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
