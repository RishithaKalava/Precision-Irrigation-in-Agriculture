import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  MONTHLY_WATER_DATA,
  SEASON_SUMMARY_ROWS,
} from '../data/caseStudyData';

type ChartView = 'monthly' | 'seasonal';

export function OutcomesSection() {
  const [chartView, setChartView] = useState<ChartView>('monthly');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const maxMonthlyValue = 1100;
  const activeHoverPoint =
    MONTHLY_WATER_DATA.find((d) => d.month === hoveredMonth) ?? null;

  return (
    <div className="rounded-lg border border-[#E2E6E0] bg-white p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E6E0]">
        <h2 className="font-serif text-2xl font-medium text-[#111827]">
          Water &amp; Yield Analytics
        </h2>

        <div
          role="group"
          aria-label="Analytics view"
          className="relative inline-flex rounded-md bg-[#F2F4F1] p-1"
        >
          {(
            [
              { id: 'monthly', label: 'Monthly Water (m³/ha)' },
              { id: 'seasonal', label: 'Two-Season Comparison' },
            ] as const
          ).map((tab) => {
            const active = chartView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setChartView(tab.id)}
                className={`relative z-10 min-h-[34px] cursor-pointer rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                  active
                    ? 'text-[#111827]'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="analyticsTabIndicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded bg-white shadow-xs"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {chartView === 'monthly' ? (
          <motion.div
            key="monthly"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4B5563]">
              <div className="flex flex-wrap items-center gap-5">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#CBD5E1]" />
                  Manual Baseline
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#0369A1]" />
                  Season 1
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#14532D]" />
                  Season 2
                </span>
              </div>
              <span className="font-mono text-xs text-[#111827] tabular-nums">
                {activeHoverPoint
                  ? `${activeHoverPoint.month}: ${activeHoverPoint.manualM3Ha} → ${activeHoverPoint.season2M3Ha} m³/ha (-${Math.round(
                      ((activeHoverPoint.manualM3Ha -
                        activeHoverPoint.season2M3Ha) /
                        activeHoverPoint.manualM3Ha) *
                        100
                    )}%)`
                  : 'Apr – Sep (m³/ha)'}
              </span>
            </div>

            <div className="mt-4 w-full overflow-x-auto">
              <svg
                viewBox="0 0 600 245"
                className="h-auto w-full min-w-[440px]"
                role="img"
                aria-label="Monthly vineyard water consumption chart"
              >
                {[0, 250, 500, 750, 1000].map((val) => {
                  const y = 205 - (val / maxMonthlyValue) * 180;
                  return (
                    <g key={val}>
                      <line
                        x1="48"
                        y1={y}
                        x2="585"
                        y2={y}
                        stroke="#E5E7EB"
                        strokeWidth="1"
                      />
                      <text
                        x="40"
                        y={y + 4}
                        textAnchor="end"
                        fill="#6B7280"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {MONTHLY_WATER_DATA.map((point, index) => {
                  const groupX = 72 + index * 86;
                  const manualH = (point.manualM3Ha / maxMonthlyValue) * 180;
                  const s1H = (point.season1M3Ha / maxMonthlyValue) * 180;
                  const s2H = (point.season2M3Ha / maxMonthlyValue) * 180;
                  const isHovered = hoveredMonth === point.month;

                  return (
                    <g
                      key={point.month}
                      onMouseEnter={() => setHoveredMonth(point.month)}
                      onMouseLeave={() => setHoveredMonth(null)}
                      className="cursor-pointer"
                    >
                      {isHovered && (
                        <rect
                          x={groupX - 8}
                          y="14"
                          width="72"
                          height="194"
                          rx="4"
                          fill="#F2F4F1"
                        />
                      )}
                      <motion.rect
                        x={groupX}
                        y={205 - manualH}
                        width="16"
                        height={manualH}
                        rx="2"
                        fill="#CBD5E1"
                        style={{
                          transformBox: 'fill-box',
                          transformOrigin: 'bottom',
                        }}
                        initial={{ scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.5,
                          delay: index * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      />
                      <motion.rect
                        x={groupX + 20}
                        y={205 - s1H}
                        width="16"
                        height={s1H}
                        rx="2"
                        fill="#0369A1"
                        style={{
                          transformBox: 'fill-box',
                          transformOrigin: 'bottom',
                        }}
                        initial={{ scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.55,
                          delay: index * 0.04 + 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      />
                      <motion.rect
                        x={groupX + 40}
                        y={205 - s2H}
                        width="16"
                        height={s2H}
                        rx="2"
                        fill="#14532D"
                        style={{
                          transformBox: 'fill-box',
                          transformOrigin: 'bottom',
                        }}
                        initial={{ scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.6,
                          delay: index * 0.04 + 0.12,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      />
                      <text
                        x={groupX + 28}
                        y="228"
                        textAnchor="middle"
                        fill={isHovered ? '#111827' : '#4B5563'}
                        fontSize="11"
                        fontWeight={isHovered ? '600' : '500'}
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {point.month}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="seasonal"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 space-y-5"
          >
            {SEASON_SUMMARY_ROWS.map((row, idx) => {
              const waterRatio = row.waterM3Ha / 4500;
              const yieldRatio = row.yieldTonnesHa / 10.5;
              return (
                <div key={row.period} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#111827]">
                      {row.period}
                    </span>
                    <span className="font-mono text-[#14532D] tabular-nums">
                      {row.deltaWater}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <div className="flex justify-between text-[11px] text-[#6B7280] mb-1">
                        <span>Water</span>
                        <span className="font-mono tabular-nums">
                          {row.waterM3Ha.toLocaleString()} m³/ha
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-xs bg-[#EDF0EC] overflow-hidden">
                        <motion.div
                          className="h-full origin-left bg-[#0369A1]"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: waterRatio }}
                          transition={{
                            duration: 0.6,
                            delay: idx * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-[#6B7280] mb-1">
                        <span>Yield</span>
                        <span className="font-mono tabular-nums">
                          {row.yieldTonnesHa.toFixed(1)} t/ha
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-xs bg-[#EDF0EC] overflow-hidden">
                        <motion.div
                          className="h-full origin-left bg-[#14532D]"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: yieldRatio }}
                          transition={{
                            duration: 0.65,
                            delay: idx * 0.08 + 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Telemetry Table */}
      <div className="mt-8 overflow-x-auto border-t border-[#E2E6E0] pt-4">
        <table className="w-full min-w-[540px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2E6E0] text-[#6B7280]">
              <th className="py-2.5 pr-4 font-semibold text-[#111827]">
                Season
              </th>
              <th className="py-2.5 px-4 font-semibold text-[#111827]">Mode</th>
              <th className="py-2.5 px-4 text-right font-semibold text-[#111827]">
                Water (m³/ha)
              </th>
              <th className="py-2.5 px-4 text-right font-semibold text-[#111827]">
                Delta
              </th>
              <th className="py-2.5 pl-4 text-right font-semibold text-[#111827]">
                Yield
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E6E0]">
            {SEASON_SUMMARY_ROWS.map((row) => (
              <tr
                key={row.period}
                className="transition-colors hover:bg-[#F2F4F1]/60"
              >
                <td className="py-3 pr-4 font-medium text-[#111827]">
                  {row.period}
                </td>
                <td className="py-3 px-4 text-[#4B5563]">
                  {row.controlMethod}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-[#111827]">
                  {row.waterM3Ha.toLocaleString()}
                </td>
                <td
                  className={`py-3 px-4 text-right font-mono font-semibold tabular-nums ${
                    row.deltaWater.startsWith('-')
                      ? 'text-[#14532D]'
                      : 'text-[#6B7280]'
                  }`}
                >
                  {row.deltaWater}
                </td>
                <td className="py-3 pl-4 text-right font-mono tabular-nums text-[#111827]">
                  {row.yieldTonnesHa.toFixed(1)} t/ha
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
