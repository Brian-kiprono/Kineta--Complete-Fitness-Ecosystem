import type { WorkoutProgram } from '../../types/domain';

const TONE_PALETTES: Record<
  WorkoutProgram['coverTone'],
  { bg: string; accent: string; line: string }
> = {
  ember: {
    bg: 'from-[#1B1312] via-[#261816] to-[#121418]',
    accent: '#E84D27',
    line: 'rgba(232,77,39,0.28)',
  },
  slate: {
    bg: 'from-[#141920] via-[#1B222C] to-[#101318]',
    accent: '#94A3B8',
    line: 'rgba(148,163,184,0.24)',
  },
  emerald: {
    bg: 'from-[#101C18] via-[#152821] to-[#0E1315]',
    accent: '#10B981',
    line: 'rgba(16,185,129,0.25)',
  },
  cobalt: {
    bg: 'from-[#111827] via-[#162238] to-[#0E1117]',
    accent: '#3B82F6',
    line: 'rgba(59,130,246,0.26)',
  },
  amber: {
    bg: 'from-[#1F1811] via-[#292014] to-[#121316]',
    accent: '#F59E0B',
    line: 'rgba(245,158,11,0.24)',
  },
  stone: {
    bg: 'from-[#1A1A18] via-[#242420] to-[#121316]',
    accent: '#D6D3D1',
    line: 'rgba(214,211,209,0.22)',
  },
};

export function ProgramCover({
  tone,
  category,
  durationWeeks,
  compact = false,
}: {
  tone: WorkoutProgram['coverTone'];
  category: string;
  durationWeeks: number;
  compact?: boolean;
}) {
  const palette = TONE_PALETTES[tone];

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} ${
        compact ? 'h-28' : 'h-40'
      } flex flex-col justify-between p-4`}
    >
      <svg
        viewBox="0 0 320 160"
        fill="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle cx="268" cy="44" r="72" stroke={palette.line} strokeWidth="1.2" />
        <circle cx="268" cy="44" r="46" stroke={palette.line} strokeWidth="1.2" />
        <path
          d="M0 128 Q90 92 180 118 T320 96"
          stroke={palette.accent}
          strokeOpacity="0.45"
          strokeWidth="1.6"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs text-white/75 font-medium">
        <span>{category}</span>
        <span className="font-mono tabular-nums">{durationWeeks}W</span>
      </div>

      <div className="relative z-10 flex items-center gap-2">
        <span
          className="h-1.5 w-8 rounded-full"
          style={{ backgroundColor: palette.accent }}
        />
      </div>
    </div>
  );
}
