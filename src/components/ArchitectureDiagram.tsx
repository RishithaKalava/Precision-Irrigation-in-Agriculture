import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  CloudRain,
  Cpu,
  Droplets,
  Gauge,
} from 'lucide-react';
import {
  ARCHITECTURE_STAGES,
  type ArchitectureStage,
} from '../data/caseStudyData';

const STAGE_ICONS: Record<ArchitectureStage['id'], typeof Droplets> = {
  sensors: Gauge,
  weather: CloudRain,
  edge: Cpu,
  valves: Droplets,
};

const STAGE_TIMINGS_MS: Record<ArchitectureStage['id'], string> = {
  sensors: '11 ms',
  weather: '22 ms',
  edge: '36 ms',
  valves: '44 ms',
};

export function ArchitectureDiagram() {
  const [selectedId, setSelectedId] = useState<ArchitectureStage['id']>('edge');
  const [isPulsing, setIsPulsing] = useState<boolean>(false);

  const activeStage =
    ARCHITECTURE_STAGES.find((stage) => stage.id === selectedId) ??
    ARCHITECTURE_STAGES[2];

  useEffect(() => {
    if (!isPulsing) return;
    const sequence: ArchitectureStage['id'][] = [
      'sensors',
      'weather',
      'edge',
      'valves',
    ];
    let stepIndex = 0;
    setSelectedId(sequence[0]);

    const timer = window.setInterval(() => {
      stepIndex += 1;
      if (stepIndex >= sequence.length) {
        window.clearInterval(timer);
        setIsPulsing(false);
        return;
      }
      setSelectedId(sequence[stepIndex]);
    }, 520);

    return () => window.clearInterval(timer);
  }, [isPulsing]);

  return (
    <div className="rounded-lg border border-[#E2E6E0] bg-white p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E6E0]">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#111827]">
            System Architecture
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs text-[#14532D] tabular-nums">
            Loop · {STAGE_TIMINGS_MS[selectedId]}
          </span>
          <button
            type="button"
            onClick={() => setIsPulsing(true)}
            disabled={isPulsing}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E6E0] bg-[#F9FAF8] px-3.5 py-1.5 text-xs font-semibold text-[#111827] transition-all hover:border-[#14532D] hover:text-[#14532D] active:scale-[0.97] disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#14532D]"
          >
            <Activity className="h-3.5 w-3.5 text-[#14532D]" />
            {isPulsing ? 'Tracing Loop...' : 'Trace Signal'}
          </button>
        </div>
      </div>

      {/* 4-Stage Interactive Pipeline */}
      <div className="mt-7">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch lg:gap-0">
          {ARCHITECTURE_STAGES.map((stage, idx) => {
            const Icon = STAGE_ICONS[stage.id];
            const isSelected = stage.id === selectedId;
            const isEdge = stage.id === 'edge';

            return (
              <div key={stage.id} className="contents">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => {
                    setIsPulsing(false);
                    setSelectedId(stage.id);
                  }}
                  aria-pressed={isSelected}
                  className={`relative group flex min-h-[128px] cursor-pointer flex-col justify-between rounded-md border p-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                    isSelected
                      ? isEdge
                        ? 'border-[#14532D] bg-[#14532D]/[0.04]'
                        : 'border-[#0369A1] bg-[#0369A1]/[0.04]'
                      : 'border-[#E2E6E0] bg-[#F9FAF8] hover:border-[#9CA3AF] hover:bg-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="pipelineActiveRing"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`pointer-events-none absolute -inset-px rounded-md border-2 ${
                        isEdge ? 'border-[#14532D]' : 'border-[#0369A1]'
                      }`}
                    />
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#4B5563] tabular-nums">
                      {stage.step}
                    </span>
                    <Icon
                      className={`h-4 w-4 transition-colors duration-150 ${
                        isSelected
                          ? isEdge
                            ? 'text-[#14532D]'
                            : 'text-[#0369A1]'
                          : 'text-[#6B7280] group-hover:text-[#111827]'
                      }`}
                      strokeWidth={1.75}
                    />
                  </div>

                  <div className="mt-2.5">
                    <div className="text-sm font-semibold text-[#111827] leading-snug">
                      {stage.title}
                    </div>
                    <div className="mt-1 text-xs text-[#4B5563]">
                      {stage.shortSubtitle}
                    </div>
                  </div>
                </motion.button>

                {idx < ARCHITECTURE_STAGES.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="flex items-center justify-center py-1 lg:px-2 lg:py-0"
                  >
                    <svg
                      viewBox="0 0 44 16"
                      className="hidden h-4 w-10 lg:block"
                      fill="none"
                    >
                      <line
                        x1="2"
                        y1="8"
                        x2="34"
                        y2="8"
                        stroke="#CBD5E1"
                        strokeWidth="1.5"
                      />
                      <line
                        x1="2"
                        y1="8"
                        x2="34"
                        y2="8"
                        stroke="#0369A1"
                        strokeWidth="2"
                        strokeDasharray="6 18"
                        className="animate-signal-flow"
                      />
                      <path
                        d="M32 3.5L39 8L32 12.5"
                        stroke="#0369A1"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <ArrowRight className="h-4 w-4 rotate-90 text-[#0369A1] lg:hidden" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Local Feedback Loop SVG Rail */}
        <div className="mt-4 hidden lg:block">
          <svg
            viewBox="0 0 1000 44"
            className="h-11 w-full"
            fill="none"
            role="img"
            aria-label="Local closed-loop root-zone moisture feedback"
          >
            <path
              d="M 885 4 L 885 26 Q 885 34 877 34 L 123 34 Q 115 34 115 26 L 115 6"
              stroke="#D1D5DB"
              strokeWidth="1.5"
            />
            <path
              d="M 885 4 L 885 26 Q 885 34 877 34 L 123 34 Q 115 34 115 26 L 115 6"
              stroke="#14532D"
              strokeWidth="1.75"
              strokeDasharray="8 16"
              className="animate-signal-flow"
            />
            <path
              d="M 110 12 L 115 5 L 120 12"
              stroke="#14532D"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="380" y="22" width="240" height="20" rx="4" fill="#FFFFFF" />
            <text
              x="500"
              y="36"
              textAnchor="middle"
              fill="#14532D"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Local Sensor-Actuator Loop
            </text>
          </svg>
        </div>
      </div>

      {/* Animated Spec Strip */}
      <div className="mt-6 border-t border-[#E2E6E0] pt-5 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.dl
            key={activeStage.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-5 sm:grid-cols-3 text-xs"
          >
            <div>
              <dt className="text-[#6B7280]">Active Stage</dt>
              <dd className="mt-1 font-semibold text-[#111827]">
                {activeStage.step} · {activeStage.title}
              </dd>
            </div>
            <div>
              <dt className="text-[#6B7280]">Signal Output</dt>
              <dd className="mt-1 font-mono text-[#0369A1]">
                {activeStage.outputSignal}
              </dd>
            </div>
            <div>
              <dt className="text-[#6B7280]">Cadence &amp; Latency</dt>
              <dd className="mt-1 font-mono text-[#14532D] tabular-nums">
                {activeStage.latencyLabel}
              </dd>
            </div>
          </motion.dl>
        </AnimatePresence>
      </div>
    </div>
  );
}
