import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ACTIVITY_CATEGORIES } from '../../config/constants';
import { useAppStore } from '../../stores/useAppStore';
import { toLocalDateKey } from '../../utils/date';
import { createId, sanitizeText } from '../../utils/sanitize';
import { distanceUnitLabel, fromDisplayDistanceToKm } from '../../utils/units';
import { activityFormSchema, type ActivityFormValues } from '../../validation/schemas';
import { Button, Input, Modal, Select, Textarea } from '../ui/Primitives';

export function QuickLogModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const saveActivity = useAppStore((s) => s.saveActivity);
  const profile = useAppStore((s) => s.profile);
  const unitSystem = profile?.unitSystem ?? 'metric';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ActivityFormValues>({
    resolver: zodResolver(activityFormSchema) as never,
    defaultValues: {
      title: '',
      category: 'Walking',
      date: toLocalDateKey(),
      durationMinutes: 30,
      distanceValue: undefined,
      steps: undefined,
      notes: '',
    },
  });

  const onSubmit = async (values: ActivityFormValues) => {
    await saveActivity({
      id: createId('act'),
      date: values.date,
      category: values.category,
      title: sanitizeText(values.title, 80),
      durationMinutes: values.durationMinutes,
      distanceKm:
        values.distanceValue && values.distanceValue > 0
          ? fromDisplayDistanceToKm(values.distanceValue, unitSystem)
          : undefined,
      steps: values.steps && values.steps > 0 ? values.steps : undefined,
      notes: sanitizeText(values.notes, 400),
      source: 'manual',
      isDemoData: false,
      createdAt: new Date().toISOString(),
    });
    reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log Physical Activity"
      subtitle="Recorded as manually entered activity (separate from wearable imports)"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Activity Title"
          placeholder="e.g. Evening 5K Run"
          error={errors.title?.message}
          {...register('title')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Category"
            error={errors.category?.message}
            {...register('category')}
          >
            {ACTIVITY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Input
            label="Date"
            type="date"
            error={errors.date?.message}
            {...register('date')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Duration (min)"
            type="number"
            min={1}
            max={720}
            error={errors.durationMinutes?.message}
            {...register('durationMinutes')}
          />
          <Input
            label={`Distance (${distanceUnitLabel(unitSystem)})`}
            type="number"
            min={0}
            step="0.1"
            placeholder="Optional"
            error={errors.distanceValue?.message}
            {...register('distanceValue')}
          />
          <Input
            label="Steps (manual)"
            type="number"
            min={0}
            placeholder="Optional"
            error={errors.steps?.message}
            {...register('steps')}
          />
        </div>

        <Textarea
          label="Notes"
          rows={2}
          placeholder="Terrain, perceived effort, or route notes..."
          error={errors.notes?.message}
          {...register('notes')}
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            Save Activity
          </Button>
        </div>
      </form>
    </Modal>
  );
}
