import { CheckCircle2, Pause, Play, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DIFFICULTY_LEVELS } from '../config/constants';
import {
  Button,
  Card,
  ConfirmDialog,
  Drawer,
  EmptyState,
  Input,
  SegmentedTabs,
  Select,
} from '../components/ui/Primitives';
import { ProgramCover } from '../components/visuals/ProgramCover';
import { useAppStore } from '../stores/useAppStore';
import type { WorkoutProgram } from '../types/domain';

export function DiscoverPage() {
  const programs = useAppStore((s) => s.programs);
  const enrollments = useAppStore((s) => s.enrollments);
  const workoutTemplates = useAppStore((s) => s.workoutTemplates);
  const enrollInProgram = useAppStore((s) => s.enrollInProgram);
  const setEnrollmentStatus = useAppStore((s) => s.setEnrollmentStatus);
  const leaveProgram = useAppStore((s) => s.leaveProgram);
  const startWorkout = useAppStore((s) => s.startWorkout);

  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [viewFilter, setViewFilter] = useState<'all' | 'enrolled' | 'challenges'>('all');
  const [selectedProgram, setSelectedProgram] = useState<WorkoutProgram | null>(null);
  const [confirmLeaveId, setConfirmLeaveId] = useState<string | null>(null);

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programs.filter((prog) => {
      if (viewFilter === 'enrolled') {
        const isEnrolled = enrollments.some((e) => e.programId === prog.id);
        if (!isEnrolled) return false;
      }
      if (viewFilter === 'challenges' && !prog.isChallenge) {
        return false;
      }
      if (difficultyFilter !== 'All' && prog.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        prog.title.toLowerCase().includes(q) ||
        prog.category.toLowerCase().includes(q) ||
        prog.description.toLowerCase().includes(q) ||
        prog.targetMuscles.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [programs, enrollments, search, difficultyFilter, viewFilter]);

  const activeEnrollment = selectedProgram
    ? enrollments.find((e) => e.programId === selectedProgram.id)
    : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#111317] dark:text-[#F3F4F6]">
            Structured Training Programs
          </h2>
          <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] mt-1">
            Multi-week educational training tracks that schedule sessions automatically into your calendar.
          </p>
        </div>

        <SegmentedTabs
          value={viewFilter}
          onChange={setViewFilter}
          tabs={[
            { value: 'all', label: 'All Programs' },
            { value: 'enrolled', label: `Active (${enrollments.length})` },
            { value: 'challenges', label: 'Challenges' },
          ]}
        />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-[#707784] absolute left-3.5 top-3.5 pointer-events-none" />
          <Input
            aria-label="Search programs"
            placeholder="Search programs by focus, muscle group, or goal..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Filter by difficulty"
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
        >
          <option value="All">All Levels</option>
          {DIFFICULTY_LEVELS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>
      </div>

      {/* Program Grid */}
      {filteredPrograms.length === 0 ? (
        <EmptyState
          title="No matching programs"
          description="Adjust your search term or difficulty filter to view available training plans."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setDifficultyFilter('All');
            setViewFilter('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPrograms.map((prog) => {
            const enr = enrollments.find((e) => e.programId === prog.id);
            const completedCount = enr?.completedSessionIds.length ?? 0;
            const totalSessions = prog.sessions.length;
            const pct =
              totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

            return (
              <Card
                key={prog.id}
                className="overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <ProgramCover
                    tone={prog.coverTone}
                    category={prog.isChallenge ? `${prog.category} Challenge` : prog.category}
                    durationWeeks={prog.durationWeeks}
                  />
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#707784] dark:text-[#7C8492]">
                      <span>{prog.difficulty}</span>
                      <span>
                        {prog.sessionsPerWeek}x/wk · ~{prog.estimatedSessionMinutes} min
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#111317] dark:text-[#F3F4F6]">
                      {prog.title}
                    </h3>
                    <p className="text-xs text-[#4B515C] dark:text-[#B4BAC4] leading-relaxed">
                      {prog.subtitle}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#E4E4DF] dark:border-[#232832] space-y-3">
                  {enr && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                          {enr.status === 'paused' ? 'Paused' : 'Enrolled'}
                        </span>
                        <span className="font-mono tabular-nums text-[#707784]">
                          {completedCount}/{totalSessions} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#EFEFEA] dark:bg-[#1B1F26] overflow-hidden">
                        <div
                          className="h-full bg-[#E84D27]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedProgram(prog)}
                    >
                      View Plan
                    </Button>
                    {!enr ? (
                      <Button size="sm" onClick={() => enrollInProgram(prog.id)}>
                        Enroll
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => setSelectedProgram(prog)}
                      >
                        Continue
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Program Detail Drawer */}
      <Drawer
        open={Boolean(selectedProgram)}
        onClose={() => setSelectedProgram(null)}
        title={selectedProgram?.title ?? ''}
        subtitle={
          selectedProgram
            ? `${selectedProgram.durationWeeks} weeks · ${selectedProgram.sessionsPerWeek} sessions/week · ${selectedProgram.difficulty}`
            : ''
        }
      >
        {selectedProgram && (
          <div className="space-y-6">
            <p className="text-sm text-[#4B515C] dark:text-[#B4BAC4] leading-relaxed">
              {selectedProgram.description}
            </p>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#F7F7F5] dark:bg-[#0B0D10] border border-[#E4E4DF] dark:border-[#232832] text-xs">
              <div>
                <span className="text-[#707784]">Equipment</span>
                <p className="font-medium mt-0.5">{selectedProgram.equipment.join(', ')}</p>
              </div>
              <div>
                <span className="text-[#707784]">Target Focus</span>
                <p className="font-medium mt-0.5">{selectedProgram.targetMuscles.join(', ')}</p>
              </div>
            </div>

            {/* Enrollment Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              {!activeEnrollment ? (
                <Button onClick={() => enrollInProgram(selectedProgram.id)}>
                  Enroll in Program
                </Button>
              ) : (
                <>
                  {activeEnrollment.status === 'active' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEnrollmentStatus(activeEnrollment.id, 'paused')}
                    >
                      <Pause className="w-4 h-4" />
                      Pause Program
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEnrollmentStatus(activeEnrollment.id, 'active')}
                    >
                      <Play className="w-4 h-4" />
                      Resume Program
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmLeaveId(activeEnrollment.id)}
                    className="text-red-600 dark:text-red-400"
                  >
                    Leave Program
                  </Button>
                </>
              )}
            </div>

            {/* Sessions List */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold">
                Program Schedule ({selectedProgram.sessions.length} sessions)
              </h3>
              <div className="divide-y divide-[#E4E4DF] dark:divide-[#232832] border border-[#E4E4DF] dark:border-[#232832] rounded-xl overflow-hidden">
                {selectedProgram.sessions.map((sess) => {
                  const isCompleted =
                    activeEnrollment?.completedSessionIds.includes(sess.id) ?? false;
                  const tpl = workoutTemplates.find(
                    (w) => w.id === sess.workoutTemplateId,
                  );
                  return (
                    <div
                      key={sess.id}
                      className="p-3.5 bg-white dark:bg-[#13161B] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {isCompleted && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          )}
                          <p className="text-sm font-medium truncate">{sess.title}</p>
                        </div>
                        <p className="text-xs text-[#707784] dark:text-[#7C8492]">
                          {sess.focus} · ~{selectedProgram.estimatedSessionMinutes} min
                        </p>
                      </div>
                      {tpl && (
                        <Button
                          size="sm"
                          variant={isCompleted ? 'secondary' : 'primary'}
                          onClick={() => {
                            setSelectedProgram(null);
                            startWorkout(tpl, {
                              programId: selectedProgram.id,
                              programSessionId: sess.id,
                            });
                          }}
                        >
                          <Play className="w-3.5 h-3.5" />
                          {isCompleted ? 'Replay' : 'Start'}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="text-xs text-[#707784] dark:text-[#7C8492]">
              {selectedProgram.disclaimerNote}
            </p>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(confirmLeaveId)}
        title="Leave Program?"
        message="This will remove your active enrollment and cancel future uncompleted sessions from your calendar. Completed workout history will be preserved."
        confirmLabel="Leave Program"
        danger
        onConfirm={async () => {
          if (confirmLeaveId) {
            await leaveProgram(confirmLeaveId);
          }
          setConfirmLeaveId(null);
          setSelectedProgram(null);
        }}
        onCancel={() => setConfirmLeaveId(null)}
      />
    </div>
  );
}
