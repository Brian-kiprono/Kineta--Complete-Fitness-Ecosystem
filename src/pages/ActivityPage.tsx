import { zodResolver } from '@hookform/resolvers/zod';
import { Droplets, Minus, Plus, Smartphone, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  DEMO_NUTRITION_REFERENCE_FOODS,
  MEDICAL_DISCLAIMER,
} from '../config/constants';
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
import { HEALTH_INTEGRATION_CAPABILITIES } from '../services/healthIntegrationService';
import { useAppStore } from '../stores/useAppStore';
import type { MealCategory } from '../types/domain';
import { formatReadableDate, getStartOfWeekKey, toLocalDateKey } from '../utils/date';
import { createId, sanitizeText } from '../utils/sanitize';
import { formatDistance, formatFluid } from '../utils/units';
import { nutritionFormSchema, type NutritionFormValues } from '../validation/schemas';

export function ActivityPage({
  onOpenQuickActivity,
}: {
  onOpenQuickActivity: () => void;
}) {
  const activities = useAppStore((s) => s.activities);
  const deleteActivity = useAppStore((s) => s.deleteActivity);
  const nutritionEntries = useAppStore((s) => s.nutritionEntries);
  const saveNutritionEntry = useAppStore((s) => s.saveNutritionEntry);
  const deleteNutritionEntry = useAppStore((s) => s.deleteNutritionEntry);
  const wellnessEntries = useAppStore((s) => s.wellnessEntries);
  const saveWellnessEntry = useAppStore((s) => s.saveWellnessEntry);
  const addWaterMl = useAppStore((s) => s.addWaterMl);
  const profile = useAppStore((s) => s.profile);

  const [sectionTab, setSectionTab] = useState<'activity' | 'nutrition' | 'integrations'>(
    'activity',
  );
  const [rangeTab, setRangeTab] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [mealModalOpen, setMealModalOpen] = useState(false);

  const unitSystem = profile?.unitSystem ?? 'metric';
  const todayKey = toLocalDateKey();
  const weekStartKey = getStartOfWeekKey(todayKey);
  const monthPrefix = todayKey.slice(0, 7);

  const filteredActivities = useMemo(() => {
    if (rangeTab === 'daily') return activities.filter((a) => a.date === todayKey);
    if (rangeTab === 'weekly') return activities.filter((a) => a.date >= weekStartKey);
    return activities.filter((a) => a.date.startsWith(monthPrefix));
  }, [activities, rangeTab, todayKey, weekStartKey, monthPrefix]);

  const summary = useMemo(() => {
    return {
      totalMinutes: filteredActivities.reduce((s, a) => s + a.durationMinutes, 0),
      totalDistanceKm:
        Math.round(
          filteredActivities.reduce((s, a) => s + (a.distanceKm ?? 0), 0) * 10,
        ) / 10,
      totalSteps: filteredActivities.reduce((s, a) => s + (a.steps ?? 0), 0),
      count: filteredActivities.length,
    };
  }, [filteredActivities]);

  const todayWellness = useMemo(
    () =>
      wellnessEntries.find((w) => w.date === todayKey) ?? {
        id: `well-${todayKey}`,
        date: todayKey,
        waterMl: 0,
        sleepHours: undefined,
        recoveryNote: '',
        energyRating: undefined,
        updatedAt: new Date().toISOString(),
      },
    [wellnessEntries, todayKey],
  );

  const [sleepInput, setSleepInput] = useState(
    todayWellness.sleepHours !== undefined ? String(todayWellness.sleepHours) : '',
  );
  const [recoveryInput, setRecoveryInput] = useState(todayWellness.recoveryNote);

  useEffect(() => {
    setSleepInput(
      todayWellness.sleepHours !== undefined ? String(todayWellness.sleepHours) : '',
    );
    setRecoveryInput(todayWellness.recoveryNote);
  }, [todayWellness.sleepHours, todayWellness.recoveryNote]);

  const todayMeals = useMemo(
    () => nutritionEntries.filter((n) => n.date === todayKey),
    [nutritionEntries, todayKey],
  );

  const nutritionTotals = useMemo(() => {
    return todayMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + (m.calories ?? 0),
        protein: acc.protein + (m.proteinG ?? 0),
        carbs: acc.carbs + (m.carbsG ?? 0),
        fat: acc.fat + (m.fatG ?? 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );
  }, [todayMeals]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NutritionFormValues>({
    resolver: zodResolver(nutritionFormSchema) as never,
    defaultValues: {
      foodName: '',
      mealCategory: 'Lunch',
      date: todayKey,
      calories: undefined,
      proteinG: undefined,
      carbsG: undefined,
      fatG: undefined,
      notes: '',
    },
  });

  const onSaveMeal = async (values: NutritionFormValues) => {
    await saveNutritionEntry({
      id: createId('nut'),
      date: values.date,
      mealCategory: values.mealCategory,
      foodName: sanitizeText(values.foodName, 100),
      calories: values.calories,
      proteinG: values.proteinG,
      carbsG: values.carbsG,
      fatG: values.fatG,
      notes: sanitizeText(values.notes, 240),
      isSampleData: false,
      createdAt: new Date().toISOString(),
    });
    reset({
      foodName: '',
      mealCategory: 'Lunch',
      date: todayKey,
      notes: '',
    });
    setMealModalOpen(false);
  };

  const handleSaveWellness = async () => {
    const parsedSleep = sleepInput.trim() ? Number(sleepInput) : undefined;
    await saveWellnessEntry({
      ...todayWellness,
      sleepHours:
        parsedSleep !== undefined && parsedSleep >= 0 && parsedSleep <= 24
          ? parsedSleep
          : undefined,
      recoveryNote: sanitizeText(recoveryInput, 400),
      updatedAt: new Date().toISOString(),
    });
  };

  const waterTarget = profile?.dailyWaterTargetMl ?? 2500;
  const waterPct = Math.min(100, Math.round((todayWellness.waterMl / waterTarget) * 100));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6]">
            Activity, Nutrition & Wellness
          </h2>
          <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
            Track manual movement logs, hydration, sleep, and future wearable integrations.
          </p>
        </div>

        <SegmentedTabs
          value={sectionTab}
          onChange={setSectionTab}
          tabs={[
            { value: 'activity', label: 'Activity Log' },
            { value: 'nutrition', label: 'Nutrition & Wellness' },
            { value: 'integrations', label: 'Devices & Sync' },
          ]}
        />
      </div>

      {sectionTab === 'activity' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedTabs
              value={rangeTab}
              onChange={setRangeTab}
              tabs={[
                { value: 'daily', label: 'Today' },
                { value: 'weekly', label: 'This Week' },
                { value: 'monthly', label: 'This Month' },
              ]}
            />
            <Button onClick={onOpenQuickActivity}>
              <Plus className="w-4 h-4" />
              Log Manual Activity
            </Button>
          </div>

          <Card className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E4E4DF] dark:divide-[#232832]">
            <div className="p-5">
              <span className="text-xs text-[#707784]">Active Minutes</span>
              <p className="text-2xl font-bold font-mono tabular-nums mt-1">
                {summary.totalMinutes} min
              </p>
            </div>
            <div className="p-5">
              <span className="text-xs text-[#707784]">Recorded Distance</span>
              <p className="text-2xl font-bold font-mono tabular-nums mt-1">
                {formatDistance(summary.totalDistanceKm, unitSystem)}
              </p>
            </div>
            <div className="p-5">
              <span className="text-xs text-[#707784]">Manual / Synced Steps</span>
              <p className="text-2xl font-bold font-mono tabular-nums mt-1">
                {summary.totalSteps.toLocaleString()}
              </p>
            </div>
            <div className="p-5">
              <span className="text-xs text-[#707784]">Entries</span>
              <p className="text-2xl font-bold font-mono tabular-nums mt-1">
                {summary.count}
              </p>
            </div>
          </Card>

          {filteredActivities.length === 0 ? (
            <EmptyState
              title="No activity records in this period"
              description="Log a walk, run, bike ride, or complete a structured workout to build your timeline."
              actionLabel="Log Activity"
              onAction={onOpenQuickActivity}
            />
          ) : (
            <Card className="divide-y divide-[#E4E4DF] dark:divide-[#232832]">
              {filteredActivities.map((act) => (
                <div
                  key={act.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#707784] dark:text-[#7C8492]">
                      <span>{formatReadableDate(act.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{act.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {act.source === 'manual'
                          ? 'Manual entry'
                          : act.source === 'workout_session'
                            ? 'From Live Workout'
                            : `Imported (${act.sourceDevice ?? 'Device'})`}
                      </span>
                      {act.isDemoData && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Demo Data</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-[#111317] dark:text-[#F3F4F6]">
                      {act.title}
                    </h3>
                    {act.notes && (
                      <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4]">
                        {act.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right font-mono text-xs tabular-nums space-y-0.5">
                      <p className="font-semibold text-sm text-[#111317] dark:text-[#F3F4F6]">
                        {act.durationMinutes} min
                      </p>
                      {act.distanceKm !== undefined && (
                        <p className="text-[#707784]">
                          {formatDistance(act.distanceKm, unitSystem)}
                        </p>
                      )}
                      {act.steps !== undefined && (
                        <p className="text-[#707784]">{act.steps.toLocaleString()} steps</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteActivity(act.id)}
                      aria-label={`Delete ${act.title}`}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#707784] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </Card>
          )}
        </div>
      )}

      {sectionTab === 'nutrition' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Water & Recovery Card */}
            <Card className="lg:col-span-5 p-6 space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-sky-500" />
                      Daily Hydration
                    </h3>
                    <p className="text-xs text-[#707784] mt-0.5">
                      Goal: {formatFluid(waterTarget, unitSystem)}
                    </p>
                  </div>
                  <span className="text-sm font-mono font-semibold tabular-nums">
                    {formatFluid(todayWellness.waterMl, unitSystem)} ({waterPct}%)
                  </span>
                </div>

                <div className="h-2 rounded-full bg-[#EFEFEA] dark:bg-[#1B1F26] overflow-hidden">
                  <div
                    className="h-full bg-sky-500 transition-all duration-300"
                    style={{ width: `${waterPct}%` }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => addWaterMl(todayKey, -250)}
                  >
                    <Minus className="w-3.5 h-3.5" />
                    250ml
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => addWaterMl(todayKey, 250)}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    250ml
                  </Button>
                  <Button size="sm" onClick={() => addWaterMl(todayKey, 500)}>
                    <Plus className="w-3.5 h-3.5" />
                    500ml
                  </Button>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E4E4DF] dark:border-[#232832] space-y-3">
                <h3 className="text-base font-semibold">Sleep & Recovery Log</h3>
                <Input
                  label="Sleep Duration (hours)"
                  type="number"
                  step="0.5"
                  min={0}
                  max={24}
                  placeholder="e.g. 7.5"
                  value={sleepInput}
                  onChange={(e) => setSleepInput(e.target.value)}
                />
                <Textarea
                  label="Recovery & Soreness Notes"
                  rows={2}
                  placeholder="Energy level, muscle soreness, or rest notes..."
                  value={recoveryInput}
                  onChange={(e) => setRecoveryInput(e.target.value)}
                />
                <Button size="sm" variant="secondary" onClick={handleSaveWellness}>
                  Save Wellness Note
                </Button>
              </div>
            </Card>

            {/* Meal Log Card */}
            <Card className="lg:col-span-7 p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold">Today’s Meal Log</h3>
                  <p className="text-xs text-[#707784] mt-0.5">
                    Manual entry · Sample reference foods are clearly labeled
                  </p>
                </div>
                <Button size="sm" onClick={() => setMealModalOpen(true)}>
                  <Plus className="w-4 h-4" />
                  Add Meal
                </Button>
              </div>

              {/* Totals Strip */}
              <div className="grid grid-cols-4 gap-3 p-3.5 rounded-xl bg-[#F7F7F5] dark:bg-[#0B0D10] border border-[#E4E4DF] dark:border-[#232832] font-mono tabular-nums text-xs">
                <div>
                  <span className="text-[#707784]">Calories</span>
                  <p className="text-sm font-bold mt-0.5">{nutritionTotals.calories} kcal</p>
                </div>
                <div>
                  <span className="text-[#707784]">Protein</span>
                  <p className="text-sm font-bold mt-0.5">{nutritionTotals.protein} g</p>
                </div>
                <div>
                  <span className="text-[#707784]">Carbs</span>
                  <p className="text-sm font-bold mt-0.5">{nutritionTotals.carbs} g</p>
                </div>
                <div>
                  <span className="text-[#707784]">Fat</span>
                  <p className="text-sm font-bold mt-0.5">{nutritionTotals.fat} g</p>
                </div>
              </div>

              {/* Quick Sample Foods */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#707784]">
                  Quick-add sample entries (approximate demonstration values):
                </p>
                <div className="flex flex-wrap gap-2">
                  {DEMO_NUTRITION_REFERENCE_FOODS.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() =>
                        saveNutritionEntry({
                          id: createId('nut'),
                          date: todayKey,
                          mealCategory: item.category as MealCategory,
                          foodName: item.name,
                          calories: item.calories,
                          proteinG: item.proteinG,
                          carbsG: item.carbsG,
                          fatG: item.fatG,
                          isSampleData: true,
                          createdAt: new Date().toISOString(),
                        })
                      }
                      className="text-xs px-3 py-1.5 rounded-xl border border-[#E4E4DF] dark:border-[#232832] hover:border-[#E84D27] cursor-pointer"
                    >
                      + {item.name.replace(' (Sample)', '')}
                    </button>
                  ))}
                </div>
              </div>

              {todayMeals.length === 0 ? (
                <EmptyState
                  title="No meals logged today"
                  description="Record your meals manually or pick a sample reference item above."
                />
              ) : (
                <div className="divide-y divide-[#E4E4DF] dark:divide-[#232832]">
                  {todayMeals.map((meal) => (
                    <div
                      key={meal.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-[#707784]">
                          {meal.mealCategory}
                          {meal.isSampleData ? ' · Sample Data' : ''}
                        </p>
                        <p className="text-sm font-medium truncate">{meal.foodName}</p>
                        {(meal.proteinG !== undefined ||
                          meal.carbsG !== undefined ||
                          meal.fatG !== undefined) && (
                          <p className="text-xs font-mono tabular-nums text-[#707784] mt-0.5">
                            P {meal.proteinG ?? 0}g · C {meal.carbsG ?? 0}g · F{' '}
                            {meal.fatG ?? 0}g
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {meal.calories !== undefined && (
                          <span className="text-xs font-mono tabular-nums font-semibold">
                            {meal.calories} kcal
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteNutritionEntry(meal.id)}
                          aria-label={`Delete ${meal.foodName}`}
                          className="p-1.5 rounded-lg text-[#707784] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-[#707784]">{MEDICAL_DISCLAIMER}</p>
            </Card>
          </div>
        </div>
      )}

      {sectionTab === 'integrations' && (
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="text-base font-semibold">
              Wearable & Health Platform Capabilities
            </h3>
            <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
              Kineta separates manually entered activity from device-imported telemetry. Web browsers cannot read native OS health stores directly; below are the prepared integration boundaries.
            </p>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HEALTH_INTEGRATION_CAPABILITIES.map((cap) => (
              <Card key={cap.id} className="p-5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="w-4 h-4 text-[#E84D27]" />
                  <h4 className="text-base font-semibold">{cap.name}</h4>
                </div>
                <p className="text-xs font-medium text-[#707784]">
                  {cap.connectionStatus === 'unavailable_in_browser'
                    ? 'Requires Native Mobile Wrapper'
                    : 'Requires Server-Side OAuth'}
                </p>
                <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4] leading-relaxed">
                  {cap.explanation}
                </p>
                <div className="pt-2 border-t border-[#E4E4DF] dark:border-[#232832] text-xs text-[#707784]">
                  <span className="font-medium text-[#111317] dark:text-[#F3F4F6]">
                    Supported metrics:{' '}
                  </span>
                  {cap.supportedMetrics.join(', ')}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Add Meal Modal */}
      <Modal
        open={mealModalOpen}
        onClose={() => setMealModalOpen(false)}
        title="Log Meal or Food"
        subtitle="Leave macro fields blank if unknown rather than guessing"
      >
        <form onSubmit={handleSubmit(onSaveMeal)} className="space-y-4">
          <Input
            label="Food or Meal Name"
            placeholder="e.g. Grilled chicken salad"
            error={errors.foodName?.message}
            {...register('foodName')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Meal Category" {...register('mealCategory')}>
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
              <option value="Snack">Snack</option>
            </Select>
            <Input label="Date" type="date" {...register('date')} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Input
              label="Calories (kcal)"
              type="number"
              min={0}
              placeholder="Optional"
              {...register('calories')}
            />
            <Input
              label="Protein (g)"
              type="number"
              min={0}
              placeholder="Optional"
              {...register('proteinG')}
            />
            <Input
              label="Carbs (g)"
              type="number"
              min={0}
              placeholder="Optional"
              {...register('carbsG')}
            />
            <Input
              label="Fat (g)"
              type="number"
              min={0}
              placeholder="Optional"
              {...register('fatG')}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setMealModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Meal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
