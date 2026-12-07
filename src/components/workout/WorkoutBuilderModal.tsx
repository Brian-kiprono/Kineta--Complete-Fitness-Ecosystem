import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DIFFICULTY_LEVELS, PROGRAM_CATEGORIES } from '../../config/constants';
import { useAppStore } from '../../stores/useAppStore';
import type {
  DifficultyLevel,
  EquipmentType,
  MuscleGroup,
  ProgramCategory,
  WorkoutExerciseItem,
  WorkoutTemplate,
} from '../../types/domain';
import { createId, sanitizeText } from '../../utils/sanitize';
import { customWorkoutSchema } from '../../validation/schemas';
import { Button, Input, Modal, Select, Textarea } from '../ui/Primitives';

export function WorkoutBuilderModal({
  open,
  onClose,
  editingWorkout,
}: {
  open: boolean;
  onClose: () => void;
  editingWorkout?: WorkoutTemplate | null;
}) {
  const exercises = useAppStore((s) => s.exercises);
  const saveCustomWorkout = useAppStore((s) => s.saveCustomWorkout);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProgramCategory>('Strength Training');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [items, setItems] = useState<WorkoutExerciseItem[]>([]);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    if (editingWorkout) {
      setTitle(editingWorkout.title);
      setDescription(editingWorkout.description);
      setCategory(editingWorkout.category);
      setDifficulty(editingWorkout.difficulty);
      setItems(editingWorkout.exercises);
    } else {
      setTitle('');
      setDescription('');
      setCategory('Strength Training');
      setDifficulty('Intermediate');
      setItems([]);
    }
  }, [open, editingWorkout]);

  const filteredCatalog = useMemo(() => {
    const q = exerciseSearch.trim().toLowerCase();
    return exercises.filter(
      (ex) =>
        ex.name.toLowerCase().includes(q) ||
        ex.category.toLowerCase().includes(q) ||
        ex.equipment.some((eq) => eq.toLowerCase().includes(q)),
    );
  }, [exercises, exerciseSearch]);

  const summary = useMemo(() => {
    let totalSec = 0;
    const equipmentSet = new Set<EquipmentType>();
    const muscleSet = new Set<MuscleGroup>();

    for (const item of items) {
      const ex = exercises.find((e) => e.id === item.exerciseId);
      if (ex) {
        ex.equipment.forEach((eq) => equipmentSet.add(eq));
        muscleSet.add(ex.category);
      }
      const workPerSet = item.durationSec ?? (item.reps ?? 10) * 4;
      totalSec += item.sets * (workPerSet + item.restSec);
    }

    return {
      estimatedMinutes: Math.max(5, Math.round(totalSec / 60)),
      totalSets: items.reduce((s, i) => s + i.sets, 0),
      equipment: Array.from(equipmentSet),
      targetMuscles: Array.from(muscleSet),
    };
  }, [items, exercises]);

  const addExercise = (exerciseId: string) => {
    const ex = exercises.find((e) => e.id === exerciseId);
    if (!ex) return;
    setItems((prev) => [
      ...prev,
      {
        id: createId('witem'),
        exerciseId: ex.id,
        sets: ex.suggestedSets,
        reps: ex.isTimed ? undefined : 10,
        durationSec: ex.isTimed ? ex.suggestedDurationSec ?? 45 : undefined,
        weightKg: ex.equipment.includes('Dumbbells') || ex.equipment.includes('Kettlebell') ? 10 : undefined,
        restSec: 45,
      },
    ]);
    setFormError(null);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, removed);
    setItems(copy);
  };

  const updateItem = (index: number, patch: Partial<WorkoutExerciseItem>) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    const parsed = customWorkoutSchema.safeParse({
      title,
      description,
      category,
      difficulty,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Invalid workout details.');
      return;
    }
    if (items.length === 0) {
      setFormError('Add at least one exercise to save this workout.');
      return;
    }
    for (const item of items) {
      if (item.sets < 1 || item.sets > 20) {
        setFormError('Sets per exercise must be between 1 and 20.');
        return;
      }
      if (item.restSec < 0 || item.restSec > 600) {
        setFormError('Rest interval must be between 0 and 600 seconds.');
        return;
      }
    }

    const nowIso = new Date().toISOString();
    const template: WorkoutTemplate = {
      id: editingWorkout?.id ?? createId('wk-custom'),
      title: sanitizeText(parsed.data.title, 80),
      description:
        sanitizeText(parsed.data.description, 300) ||
        `Custom ${parsed.data.category.toLowerCase()} workout built in Kineta.`,
      category: parsed.data.category,
      difficulty: parsed.data.difficulty,
      estimatedMinutes: summary.estimatedMinutes,
      equipment:
        summary.equipment.length > 0 ? summary.equipment : ['Bodyweight'],
      targetMuscles:
        summary.targetMuscles.length > 0 ? summary.targetMuscles : ['Full Body'],
      exercises: items,
      isCustom: true,
      createdAt: editingWorkout?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    await saveCustomWorkout(template);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingWorkout ? 'Edit Custom Workout' : 'Build Custom Workout'}
      subtitle="Configure exercises, sets, reps or duration, load, and rest intervals"
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6">
        {formError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Workout Name"
            placeholder="e.g. Tuesday Upper Push & Core"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProgramCategory)}
            >
              {PROGRAM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <Select
              label="Difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
            >
              {DIFFICULTY_LEVELS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <Textarea
          label="Notes / Objective"
          rows={2}
          placeholder="Optional coaching notes or pacing reminder..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Selected Exercises Sequence */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              Workout Sequence ({items.length} exercises · {summary.totalSets} sets · ~
              {summary.estimatedMinutes} min)
            </h3>
          </div>

          {items.length === 0 ? (
            <p className="text-xs text-[#707784] py-4 border border-dashed border-[#E4E4DF] dark:border-[#232832] rounded-xl text-center">
              Select exercises below to build your workout sequence.
            </p>
          ) : (
            <div className="space-y-2.5">
              {items.map((item, idx) => {
                const ex = exercises.find((e) => e.id === item.exerciseId);
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-[#E4E4DF] dark:border-[#232832] bg-[#F7F7F5] dark:bg-[#0B0D10] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold truncate">
                        {idx + 1}. {ex?.name ?? 'Exercise'}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move exercise up"
                          className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#1B1F26] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === items.length - 1}
                          aria-label="Move exercise down"
                          className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-[#1B1F26] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          aria-label="Remove exercise"
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <Input
                        label="Sets"
                        type="number"
                        min={1}
                        max={20}
                        value={item.sets}
                        onChange={(e) =>
                          updateItem(idx, { sets: Math.max(1, Number(e.target.value) || 1) })
                        }
                      />
                      {item.durationSec !== undefined ? (
                        <Input
                          label="Duration (sec)"
                          type="number"
                          min={5}
                          max={600}
                          value={item.durationSec}
                          onChange={(e) =>
                            updateItem(idx, {
                              durationSec: Math.max(5, Number(e.target.value) || 15),
                            })
                          }
                        />
                      ) : (
                        <Input
                          label="Reps"
                          type="number"
                          min={1}
                          max={200}
                          value={item.reps ?? 10}
                          onChange={(e) =>
                            updateItem(idx, { reps: Math.max(1, Number(e.target.value) || 1) })
                          }
                        />
                      )}
                      <Input
                        label="Weight (kg)"
                        type="number"
                        min={0}
                        step="0.5"
                        value={item.weightKg ?? 0}
                        onChange={(e) =>
                          updateItem(idx, {
                            weightKg: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                      />
                      <Input
                        label="Rest (sec)"
                        type="number"
                        min={0}
                        max={600}
                        value={item.restSec}
                        onChange={(e) =>
                          updateItem(idx, {
                            restSec: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Exercise Picker */}
        <div className="space-y-2.5 pt-2 border-t border-[#E4E4DF] dark:border-[#232832]">
          <Input
            label="Add Exercises from Library"
            placeholder="Search by name, muscle group, or equipment..."
            value={exerciseSearch}
            onChange={(e) => setExerciseSearch(e.target.value)}
          />
          <div className="max-h-44 overflow-y-auto divide-y divide-[#E4E4DF] dark:divide-[#232832] border border-[#E4E4DF] dark:border-[#232832] rounded-xl">
            {filteredCatalog.slice(0, 12).map((ex) => (
              <div
                key={ex.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-white dark:bg-[#13161B]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{ex.name}</p>
                  <p className="text-xs text-[#707784] dark:text-[#7C8492]">
                    {ex.category} · {ex.equipment.join(', ')}
                  </p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => addExercise(ex.id)}>
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            {editingWorkout ? 'Save Changes' : 'Create Workout'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
