import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { useAppStore } from '../stores/useAppStore';
import type { ScheduleEvent } from '../types/domain';
import {
  addDaysToDateKey,
  formatReadableDate,
  getMonthGridDates,
  getUserTimezoneLabel,
  getWeekDateKeys,
  toLocalDateKey,
} from '../utils/date';
import { createId, sanitizeText } from '../utils/sanitize';
import { scheduleFormSchema, type ScheduleFormValues } from '../validation/schemas';

export function SchedulePage() {
  const scheduleEvents = useAppStore((s) => s.scheduleEvents);
  const workoutTemplates = useAppStore((s) => s.workoutTemplates);
  const saveScheduleEvent = useAppStore((s) => s.saveScheduleEvent);
  const deleteScheduleEvent = useAppStore((s) => s.deleteScheduleEvent);
  const startWorkout = useAppStore((s) => s.startWorkout);

  const todayKey = toLocalDateKey();
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('week');
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [cursorMonth, setCursorMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);

  const timezoneLabel = useMemo(() => getUserTimezoneLabel(), []);
  const weekDates = useMemo(() => getWeekDateKeys(selectedDate), [selectedDate]);
  const monthGrid = useMemo(
    () => getMonthGridDates(cursorMonth.year, cursorMonth.month),
    [cursorMonth],
  );

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleFormSchema) as never,
    defaultValues: {
      title: '',
      date: selectedDate,
      timeOfDay: '08:00',
      type: 'workout',
      workoutTemplateId: workoutTemplates[0]?.id ?? '',
      durationMinutes: 30,
      recurrence: 'none',
      notes: '',
    },
  });

  const watchedDate = watch('date');
  const watchedTime = watch('timeOfDay');
  const watchedType = watch('type');

  const conflictWarning = useMemo(() => {
    if (!modalOpen || !watchedDate || !watchedTime) return null;
    const conflict = scheduleEvents.find(
      (ev) =>
        ev.id !== editingEvent?.id &&
        ev.status !== 'cancelled' &&
        ev.date === watchedDate &&
        ev.timeOfDay.slice(0, 2) === watchedTime.slice(0, 2),
    );
    return conflict
      ? `Schedule conflict: "${conflict.title}" is already planned on ${formatReadableDate(watchedDate)} at ${conflict.timeOfDay}.`
      : null;
  }, [modalOpen, watchedDate, watchedTime, scheduleEvents, editingEvent?.id]);

  const openNewModal = (dateKey: string = selectedDate) => {
    setEditingEvent(null);
    reset({
      title: '',
      date: dateKey,
      timeOfDay: '08:00',
      type: 'workout',
      workoutTemplateId: workoutTemplates[0]?.id ?? '',
      durationMinutes: 30,
      recurrence: 'none',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (ev: ScheduleEvent) => {
    setEditingEvent(ev);
    reset({
      title: ev.title,
      date: ev.date,
      timeOfDay: ev.timeOfDay,
      type: ev.type,
      workoutTemplateId: ev.workoutTemplateId ?? '',
      durationMinutes: ev.durationMinutes,
      recurrence: ev.recurrence,
      notes: ev.notes ?? '',
    });
    setModalOpen(true);
  };

  const onSaveEvent = async (values: ScheduleFormValues) => {
    const nowIso = new Date().toISOString();
    const baseEvent: ScheduleEvent = {
      id: editingEvent?.id ?? createId('sched'),
      date: values.date,
      timeOfDay: values.timeOfDay,
      title:
        sanitizeText(values.title, 80) ||
        (values.type === 'rest_day' ? 'Scheduled Rest Day' : 'Training Session'),
      type: values.type,
      workoutTemplateId:
        values.type === 'rest_day' ? undefined : values.workoutTemplateId || undefined,
      programId: editingEvent?.programId,
      programSessionId: editingEvent?.programSessionId,
      durationMinutes: values.durationMinutes,
      status: editingEvent?.status ?? 'scheduled',
      recurrence: values.recurrence,
      notes: sanitizeText(values.notes, 240),
      createdAt: editingEvent?.createdAt ?? nowIso,
    };

    await saveScheduleEvent(baseEvent);

    // If new weekly recurring session, generate 3 additional weekly occurrences
    if (!editingEvent && values.recurrence === 'weekly') {
      for (let w = 1; w <= 3; w++) {
        await saveScheduleEvent({
          ...baseEvent,
          id: createId('sched'),
          date: addDaysToDateKey(values.date, w * 7),
        });
      }
    }

    setModalOpen(false);
  };

  const dayEvents = useMemo(
    () => scheduleEvents.filter((ev) => ev.date === selectedDate),
    [scheduleEvents, selectedDate],
  );

  const upcomingEvents = useMemo(
    () =>
      scheduleEvents
        .filter((ev) => ev.date >= todayKey && ev.status === 'scheduled')
        .slice(0, 6),
    [scheduleEvents, todayKey],
  );

  const monthTitle = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(cursorMonth.year, cursorMonth.month, 1));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6]">
            Training Calendar & Schedule
          </h2>
          <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
            Local timezone: {timezoneLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SegmentedTabs
            value={viewMode}
            onChange={setViewMode}
            tabs={[
              { value: 'month', label: 'Month' },
              { value: 'week', label: 'Week' },
              { value: 'day', label: 'Day' },
            ]}
          />
          <Button size="sm" onClick={() => openNewModal(selectedDate)}>
            <Plus className="w-4 h-4" />
            Schedule Session
          </Button>
        </div>
      </div>

      {/* Month View */}
      {viewMode === 'month' && (
        <Card className="p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">{monthTitle}</h3>
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                aria-label="Previous month"
                onClick={() =>
                  setCursorMonth((prev) =>
                    prev.month === 0
                      ? { year: prev.year - 1, month: 11 }
                      : { year: prev.year, month: prev.month - 1 },
                  )
                }
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const now = new Date();
                  setCursorMonth({ year: now.getFullYear(), month: now.getMonth() });
                  setSelectedDate(todayKey);
                }}
              >
                Today
              </Button>
              <Button
                variant="secondary"
                size="sm"
                aria-label="Next month"
                onClick={() =>
                  setCursorMonth((prev) =>
                    prev.month === 11
                      ? { year: prev.year + 1, month: 0 }
                      : { year: prev.year, month: prev.month + 1 },
                  )
                }
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#707784] pb-1">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthGrid.map((cell) => {
              const evs = scheduleEvents.filter(
                (e) => e.date === cell.dateKey && e.status !== 'cancelled',
              );
              const isSelected = cell.dateKey === selectedDate;
              const isToday = cell.dateKey === todayKey;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateKey)}
                  className={`min-h-[68px] sm:min-h-[84px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#E84D27] bg-[#E84D27]/5'
                      : 'border-[#E4E4DF] dark:border-[#232832] hover:bg-[#F7F7F5] dark:hover:bg-[#1B1F26]/50'
                  } ${cell.inMonth ? '' : 'opacity-40'}`}
                >
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isToday ? 'font-bold text-[#E84D27]' : ''
                    }`}
                  >
                    {Number(cell.dateKey.slice(8))}
                  </span>
                  <div className="space-y-0.5 w-full overflow-hidden">
                    {evs.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className={`text-[10px] truncate px-1 py-0.5 rounded ${
                          ev.status === 'completed'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : ev.type === 'rest_day'
                              ? 'bg-[#EFEFEA] dark:bg-[#1B1F26] text-[#707784]'
                              : 'bg-[#111317] text-white dark:bg-[#F3F4F6] dark:text-[#111317]'
                        }`}
                      >
                        {ev.title}
                      </div>
                    ))}
                    {evs.length > 2 && (
                      <span className="text-[10px] text-[#707784]">
                        +{evs.length - 2} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Week View */}
      {viewMode === 'week' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">
              Week of {formatReadableDate(weekDates[0])}
            </h3>
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                aria-label="Previous week"
                onClick={() => setSelectedDate(addDaysToDateKey(selectedDate, -7))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedDate(todayKey)}
              >
                This Week
              </Button>
              <Button
                variant="secondary"
                size="sm"
                aria-label="Next week"
                onClick={() => setSelectedDate(addDaysToDateKey(selectedDate, 7))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
            {weekDates.map((dateKey) => {
              const evs = scheduleEvents.filter(
                (e) => e.date === dateKey && e.status !== 'cancelled',
              );
              const isSelected = dateKey === selectedDate;
              const isToday = dateKey === todayKey;

              return (
                <Card
                  key={dateKey}
                  className={`p-3.5 flex flex-col justify-between gap-3 min-w-0 ${
                    isSelected ? 'border-[#E84D27]' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedDate(dateKey)}
                      className="w-full text-left flex items-center justify-between pb-2 border-b border-[#E4E4DF] dark:border-[#232832] cursor-pointer"
                    >
                      <span
                        className={`text-xs font-semibold truncate ${
                          isToday ? 'text-[#E84D27]' : ''
                        }`}
                      >
                        {formatReadableDate(dateKey)}
                      </span>
                    </button>

                    <div className="space-y-2 mt-2.5">
                      {evs.length === 0 ? (
                        <p className="text-[11px] text-[#707784]">Open day</p>
                      ) : (
                        evs.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => openEditModal(ev)}
                            className="w-full text-left p-2 rounded-xl bg-[#F7F7F5] dark:bg-[#0B0D10] border border-[#E4E4DF] dark:border-[#232832] hover:border-[#E84D27] transition-colors cursor-pointer min-w-0"
                          >
                            <p className="text-[10px] font-mono text-[#707784] truncate">
                              {ev.timeOfDay} · {ev.status}
                            </p>
                            <p className="text-xs font-semibold truncate mt-0.5">
                              {ev.title}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openNewModal(dateKey)}
                    className="text-[11px] font-medium text-[#E84D27] hover:underline text-left cursor-pointer"
                  >
                    + Add
                  </button>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Day View Controls */}
      {viewMode === 'day' && (
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">
            {formatReadableDate(selectedDate)}
          </h3>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              aria-label="Previous day"
              onClick={() => setSelectedDate(addDaysToDateKey(selectedDate, -1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSelectedDate(todayKey)}
            >
              Today
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-label="Next day"
              onClick={() => setSelectedDate(addDaysToDateKey(selectedDate, 1))}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Selected Day Agenda + Upcoming Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">
                Schedule for {formatReadableDate(selectedDate)}
              </h3>
              <p className="text-xs text-[#707784]">{dayEvents.length} events</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => openNewModal(selectedDate)}>
              <Plus className="w-3.5 h-3.5" />
              Add Here
            </Button>
          </div>

          {dayEvents.length === 0 ? (
            <EmptyState
              title="Nothing scheduled on this day"
              description="Schedule a workout, add a recovery rest day, or create a weekly recurring session."
              actionLabel="Schedule Session"
              onAction={() => openNewModal(selectedDate)}
            />
          ) : (
            <div className="divide-y divide-[#E4E4DF] dark:divide-[#232832]">
              {dayEvents.map((ev) => {
                const tpl = ev.workoutTemplateId
                  ? workoutTemplates.find((w) => w.id === ev.workoutTemplateId)
                  : undefined;

                return (
                  <div
                    key={ev.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-xs text-[#707784]">
                        <span className="font-mono tabular-nums">{ev.timeOfDay}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">
                          {ev.type.replace('_', ' ')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{ev.status}</span>
                      </div>
                      <p className="text-sm font-semibold">{ev.title}</p>
                      {ev.notes && (
                        <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4]">
                          {ev.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {tpl && ev.status === 'scheduled' && (
                        <Button
                          size="sm"
                          onClick={() =>
                            startWorkout(
                              tpl,
                              ev.programId && ev.programSessionId
                                ? {
                                    programId: ev.programId,
                                    programSessionId: ev.programSessionId,
                                  }
                                : undefined,
                            )
                          }
                        >
                          <Play className="w-3.5 h-3.5" />
                          Start
                        </Button>
                      )}
                      {ev.status === 'scheduled' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            saveScheduleEvent({ ...ev, status: 'completed' })
                          }
                          aria-label="Mark completed"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEditModal(ev)}
                      >
                        Reschedule
                      </Button>
                      <button
                        type="button"
                        aria-label="Delete scheduled event"
                        onClick={() => deleteScheduleEvent(ev.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-5 sm:p-6 space-y-4">
          <h3 className="text-base font-semibold">Upcoming Sessions</h3>
          {upcomingEvents.length === 0 ? (
            <p className="text-xs text-[#707784]">
              No upcoming sessions scheduled yet.
            </p>
          ) : (
            <div className="divide-y divide-[#E4E4DF] dark:divide-[#232832]">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-[#707784] font-mono tabular-nums">
                      {formatReadableDate(ev.date)} · {ev.timeOfDay}
                    </p>
                    <p className="text-sm font-medium truncate">{ev.title}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedDate(ev.date)}
                  >
                    View
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Schedule Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEvent ? 'Reschedule / Edit Event' : 'Schedule Training or Rest Day'}
      >
        <form onSubmit={handleSubmit(onSaveEvent)} className="space-y-4">
          {conflictWarning && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{conflictWarning}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Event Type" {...register('type')}>
              <option value="workout">Workout</option>
              <option value="rest_day">Rest / Recovery Day</option>
              <option value="custom">Personal Training Event</option>
            </Select>
            <Select label="Recurrence" {...register('recurrence')}>
              <option value="none">One-time</option>
              <option value="weekly">Weekly (4 weeks)</option>
            </Select>
          </div>

          {watchedType !== 'rest_day' && (
            <Select label="Workout Template (Optional)" {...register('workoutTemplateId')}>
              <option value="">Custom / Unlinked</option>
              {workoutTemplates.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title} ({w.estimatedMinutes} min)
                </option>
              ))}
            </Select>
          )}

          <Input
            label="Session Title"
            placeholder="e.g. Morning Strength Session"
            error={errors.title?.message}
            {...register('title')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Date"
              type="date"
              error={errors.date?.message}
              {...register('date')}
            />
            <Input
              label="Local Time"
              type="time"
              error={errors.timeOfDay?.message}
              {...register('timeOfDay')}
            />
            <Input
              label="Duration (min)"
              type="number"
              min={5}
              max={360}
              error={errors.durationMinutes?.message}
              {...register('durationMinutes')}
            />
          </div>

          <Textarea
            label="Notes"
            rows={2}
            placeholder="Optional session notes..."
            {...register('notes')}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingEvent ? 'Update Event' : 'Save to Schedule'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
