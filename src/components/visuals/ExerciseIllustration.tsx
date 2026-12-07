import type { IllustrationKey } from '../../types/domain';

export function ExerciseIllustration({
  pattern,
  className = 'w-full h-36',
}: {
  pattern: IllustrationKey;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-[#EFEFEA] dark:bg-[#1B1F26] border border-[#E4E4DF] dark:border-[#232832] flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 240 140"
        fill="none"
        className="w-full h-full max-h-40"
        aria-hidden="true"
      >
        {/* Subtle technical floor baseline & grid ticks */}
        <line
          x1="20"
          y1="118"
          x2="220"
          y2="118"
          className="stroke-[#D0D0C8] dark:stroke-[#2D3340]"
          strokeWidth="1.5"
        />
        <line
          x1="60"
          y1="24"
          x2="60"
          y2="118"
          className="stroke-[#E4E4DF] dark:stroke-[#232832]"
          strokeDasharray="3 4"
        />
        <line
          x1="180"
          y1="24"
          x2="180"
          y2="118"
          className="stroke-[#E4E4DF] dark:stroke-[#232832]"
          strokeDasharray="3 4"
        />

        {pattern === 'push' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="166" cy="70" r="8" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M54 114 L152 80 L160 114" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="3" />
            <path d="M126 89 L144 114" className="stroke-[#707784]" strokeWidth="2.5" />
            <path d="M116 62 L116 42 M110 48 L116 42 L122 48" stroke="#E84D27" strokeWidth="2" />
          </g>
        )}

        {pattern === 'pull' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <line x1="64" y1="26" x2="176" y2="26" className="stroke-[#707784]" strokeWidth="3" />
            <circle cx="120" cy="48" r="8" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M98 26 L108 58 L132 58 L142 26" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M120 58 L120 92 L112 114 M120 92 L128 114" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="3" />
            <path d="M172 64 L172 40 M166 46 L172 40 L178 46" stroke="#E84D27" strokeWidth="2" />
          </g>
        )}

        {pattern === 'squat' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="122" cy="42" r="8" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M120 52 L106 84 L138 92 L134 116" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="3" />
            <path d="M118 58 L136 72" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <circle cx="142" cy="72" r="5" fill="#E84D27" />
            <path d="M76 62 L76 92 M70 86 L76 92 L82 86" stroke="#E84D27" strokeWidth="2" />
          </g>
        )}

        {pattern === 'hinge' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="156" cy="54" r="8" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M148 58 L104 72 L114 116" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="3" />
            <path d="M138 64 L138 102" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <rect x="131" y="102" width="14" height="9" rx="2" fill="#E84D27" />
            <path d="M96 64 A28 28 0 0 0 84 82" stroke="#E84D27" strokeWidth="2" />
          </g>
        )}

        {pattern === 'lunge' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="118" cy="34" r="8" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M118 44 L118 76 L148 80 L148 116" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="3" />
            <path d="M118 76 L92 104 L76 112" className="stroke-[#707784]" strokeWidth="3" />
            <path d="M174 52 L174 86 M168 80 L174 86 L180 80" stroke="#E84D27" strokeWidth="2" />
          </g>
        )}

        {pattern === 'core' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="72" cy="94" r="7.5" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M82 98 L142 98 L168 68" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="3" />
            <path d="M104 98 L104 60" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M142 98 L142 64 L170 64" className="stroke-[#707784]" strokeWidth="2.5" />
            <line x1="94" y1="108" x2="138" y2="108" stroke="#E84D27" strokeWidth="2" />
          </g>
        )}

        {pattern === 'cardio' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="128" cy="34" r="8" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M124 44 L114 74 L142 86 L132 114" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="3" />
            <path d="M114 74 L92 98" className="stroke-[#707784]" strokeWidth="3" />
            <path d="M100 54 L138 62" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M54 66 Q72 52 90 66 T126 66" stroke="#E84D27" strokeWidth="1.8" strokeDasharray="3 3" />
          </g>
        )}

        {(pattern === 'mobility' || pattern === 'stretch') && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="118" cy="48" r="8" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M118 58 L118 96 L158 96 L158 116" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="3" />
            <path d="M118 96 L82 96 L76 116" className="stroke-[#707784]" strokeWidth="3" />
            <path d="M96 42 A30 30 0 0 1 142 42" stroke="#E84D27" strokeWidth="2" />
          </g>
        )}

        {pattern === 'upper-isolation' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="120" cy="34" r="8" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M120 44 L120 84 L110 116 M120 84 L130 116" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="3" />
            <path d="M106 54 L84 54 L84 34" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <path d="M134 54 L156 54 L156 34" className="stroke-[#111317] dark:stroke-[#F3F4F6]" strokeWidth="2.5" />
            <rect x="78" y="28" width="12" height="6" rx="2" fill="#E84D27" />
            <rect x="150" y="28" width="12" height="6" rx="2" fill="#E84D27" />
          </g>
        )}
      </svg>
    </div>
  );
}
