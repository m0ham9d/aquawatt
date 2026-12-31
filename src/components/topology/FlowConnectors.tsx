export function DcFlowConnector({
  cableAreaMm2,
  dcHomerunMeters,
}: {
  cableAreaMm2: number;
  dcHomerunMeters: number;
}) {
  return (
    <div className="flex lg:flex-col items-center justify-center lg:w-[4%] shrink-0 py-1 lg:py-0 gap-1.5">
      <span className="font-mono text-[9.5px] font-bold text-[#FF7A00] whitespace-nowrap">
        DC {cableAreaMm2}mm²
      </span>
      <svg viewBox="0 0 64 16" className="hidden lg:block w-full h-4 overflow-visible" aria-hidden="true">
        <defs>
          <filter id="dcGlow" x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <line x1="0" y1="8" x2="54" y2="8" stroke="#FF7A00" strokeOpacity="0.22" strokeWidth="4" strokeLinecap="round" />
        <line x1="0" y1="8" x2="54" y2="8" stroke="#FF7A00" strokeWidth="2.5" strokeDasharray="6 8" strokeLinecap="round" filter="url(#dcGlow)" className="animate-flow-dc-fast" />
        <line x1="0" y1="8" x2="54" y2="8" stroke="#FFE0B2" strokeWidth="1.4" strokeDasharray="2 12" strokeLinecap="round" className="animate-flow-dc-fast" />
        <polygon points="52,4 62,8 52,12" fill="#FF7A00" />
      </svg>
      <svg viewBox="0 0 12 24" className="lg:hidden w-3 h-6 overflow-visible" aria-hidden="true">
        <line x1="6" y1="0" x2="6" y2="19" stroke="#FF7A00" strokeOpacity="0.22" strokeWidth="3" />
        <line x1="6" y1="0" x2="6" y2="19" stroke="#FF7A00" strokeWidth="2" strokeDasharray="4 4" className="animate-flow-dash-v" />
        <polygon points="3,17 9,17 6,23" fill="#FF7A00" />
      </svg>
      <span className="lg:hidden font-mono text-[#FF7A00] text-xs tabular-nums">
        {dcHomerunMeters}m
      </span>
    </div>
  );
}

export function AcFlowConnector({
  submersibleCableMeters,
  acCableAreaMm2,
  acCableMeters,
}: {
  submersibleCableMeters: number;
  acCableAreaMm2: number;
  acCableMeters: number;
}) {
  return (
    <div className="flex lg:flex-col items-center justify-center lg:w-[4%] shrink-0 py-1 lg:py-0 gap-1.5">
      <span className="font-mono text-[9.5px] font-bold text-[#38BDF8] whitespace-nowrap">
        {acCableAreaMm2 > 0 ? `AC ${acCableAreaMm2}mm²` : '3-Ph AC'}
      </span>
      <svg viewBox="0 0 64 20" className="hidden lg:block w-full h-5 overflow-visible" aria-hidden="true">
        <defs>
          <clipPath id="acSineClip">
            <rect x="0" y="0" width="54" height="20" />
          </clipPath>
          <filter id="acGlow" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <line x1="0" y1="10" x2="54" y2="10" stroke="#38BDF8" strokeOpacity="0.2" strokeWidth="1.5" />
        <g clipPath="url(#acSineClip)">
          <g className="animate-ac-sine">
            <path
              d="M -24 10 Q -18 2, -12 10 T 0 10 T 12 10 T 24 10 T 36 10 T 48 10 T 60 10 T 72 10 T 84 10"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.3"
              strokeLinecap="round"
              filter="url(#acGlow)"
            />
            <path
              d="M -24 10 Q -18 18, -12 10 T 0 10 T 12 10 T 24 10 T 36 10 T 48 10 T 60 10 T 72 10 T 84 10"
              fill="none"
              stroke="#7DD3FC"
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
        </g>
        <polygon points="52,6 62,10 52,14" fill="#38BDF8" />
      </svg>
      <svg viewBox="0 0 14 24" className="lg:hidden w-3.5 h-6 overflow-visible" aria-hidden="true">
        <path
          d="M 7 0 Q 2 4, 7 8 T 7 16 L 7 20"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeDasharray="4 3"
          className="animate-flow-dash-v"
        />
        <polygon points="4,17 10,17 7,23" fill="#38BDF8" />
      </svg>
      <span className="lg:hidden font-mono text-[#38BDF8] text-xs tabular-nums">
        {acCableMeters || submersibleCableMeters}m
      </span>
    </div>
  );
}

export function HydraulicFlowConnector({
  pipeLabel,
  designFlowM3Hr,
  hydraulicDurationSec,
}: {
  pipeLabel: string;
  designFlowM3Hr: number;
  hydraulicDurationSec: number;
}) {
  return (
    <div
      className="flex lg:flex-col items-center justify-center lg:w-[4%] shrink-0 py-1 lg:py-0 gap-1.5"
      title={`Laminar flow velocity correlated to ${designFlowM3Hr.toFixed(1)} m³/h`}
    >
      <span className="font-mono text-[9.5px] font-bold text-[#06B6D4] whitespace-nowrap">
        {pipeLabel}
      </span>
      <svg viewBox="0 0 64 16" className="hidden lg:block w-full h-4 overflow-visible" aria-hidden="true">
        <defs>
          <clipPath id="hydroPipeClip">
            <rect x="0" y="5" width="54" height="6" rx="3" />
          </clipPath>
          <linearGradient id="laminarCyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0891B2" stopOpacity="0.4" />
            <stop offset="25%" stopColor="#06B6D4" stopOpacity="1" />
            <stop offset="45%" stopColor="#A5F3FC" stopOpacity="1" />
            <stop offset="60%" stopColor="#06B6D4" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0891B2" stopOpacity="0.4" />
          </linearGradient>
          <filter id="hydroGlow" x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="1.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect
          x="0"
          y="4.5"
          width="54"
          height="7"
          rx="3.5"
          fill="#06B6D4"
          fillOpacity="0.16"
          stroke="#06B6D4"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <g clipPath="url(#hydroPipeClip)">
          <g className="animate-laminar-flow" style={{ animationDuration: `${hydraulicDurationSec.toFixed(2)}s` }}>
            <rect x="0" y="5.5" width="108" height="5" fill="url(#laminarCyanGrad)" filter="url(#hydroGlow)" />
          </g>
        </g>
        <polygon points="52,4 62,8 52,12" fill="#06B6D4" />
      </svg>
      <svg viewBox="0 0 12 24" className="lg:hidden w-3 h-6 overflow-visible" aria-hidden="true">
        <line x1="6" y1="0" x2="6" y2="19" stroke="#06B6D4" strokeOpacity="0.24" strokeWidth="4" />
        <line
          x1="6"
          y1="0"
          x2="6"
          y2="19"
          stroke="#06B6D4"
          strokeWidth="2.2"
          strokeDasharray="6 4"
          className="animate-flow-dash-v"
          style={{ animationDuration: `${hydraulicDurationSec.toFixed(2)}s` }}
        />
        <polygon points="3,17 9,17 6,23" fill="#06B6D4" />
      </svg>
      <span className="lg:hidden font-mono text-[#06B6D4] text-xs tabular-nums">
        {designFlowM3Hr.toFixed(1)} m³/h
      </span>
    </div>
  );
}
