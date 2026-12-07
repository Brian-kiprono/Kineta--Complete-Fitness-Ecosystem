interface ActivityRingsProps {
  moveMinutes: number;
  moveTarget: number;
  exerciseMinutes: number;
  exerciseTarget: number;
  weeklyWorkouts: number;
  weeklyTarget: number;
  size?: number;
}

export function ActivityRings({
  moveMinutes,
  moveTarget,
  exerciseMinutes,
  exerciseTarget,
  weeklyWorkouts,
  weeklyTarget,
  size = 160,
}: ActivityRingsProps) {
  const center = size / 2;
  const strokeWidth = 11;
  const gap = 4;

  const r1 = center - strokeWidth;
  const r2 = r1 - strokeWidth - gap;
  const r3 = r2 - strokeWidth - gap;

  const rings = [
    {
      label: 'Movement',
      current: moveMinutes,
      target: Math.max(1, moveTarget),
      radius: r1,
      color: '#E84D27',
      track: 'rgba(232, 77, 39, 0.14)',
      unit: 'min',
    },
    {
      label: 'Structured Training',
      current: exerciseMinutes,
      target: Math.max(1, exerciseTarget),
      radius: r2,
      color: '#10B981',
      track: 'rgba(16, 185, 129, 0.14)',
      unit: 'min',
    },
    {
      label: 'Weekly Consistency',
      current: weeklyWorkouts,
      target: Math.max(1, weeklyTarget),
      radius: r3,
      color: '#2563EB',
      track: 'rgba(37, 99, 235, 0.14)',
      unit: 'sessions',
    },
  ];

  return (
    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 w-full min-w-0">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Daily movement ${moveMinutes} of ${moveTarget} minutes, structured training ${exerciseMinutes} of ${exerciseTarget} minutes, weekly consistency ${weeklyWorkouts} of ${weeklyTarget} sessions`}
        >
          {rings.map((ring) => {
            const circumference = 2 * Math.PI * ring.radius;
            const ratio = Math.min(1, Math.max(0, ring.current / ring.target));
            const dashOffset = circumference * (1 - ratio);

            return (
              <g key={ring.label} transform={`rotate(-90 ${center} ${center})`}>
                <circle
                  cx={center}
                  cy={center}
                  r={ring.radius}
                  fill="none"
                  stroke={ring.track}
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={center}
                  cy={center}
                  r={ring.radius}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-500 ease-out"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-3.5 w-full flex-1 min-w-0">
        {rings.map((ring) => {
          const pct = Math.min(100, Math.round((ring.current / ring.target) * 100));
          return (
            <div key={ring.label} className="flex items-center justify-between gap-3 min-w-0">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: ring.color }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium text-[#4B515C] dark:text-[#B4BAC4] truncate">
                    {ring.label}
                  </span>
                </div>
                <p className="text-base font-semibold font-mono tabular-nums text-[#111317] dark:text-[#F3F4F6] mt-0.5 truncate">
                  {ring.current}
                  <span className="text-xs font-normal text-[#707784] dark:text-[#7C8492]">
                    {' '}
                    / {ring.target} {ring.unit}
                  </span>
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#707784] dark:text-[#7C8492] shrink-0">
                {pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
