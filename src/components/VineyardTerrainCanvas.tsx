import { motion } from 'motion/react';
import { TERRAIN_ZONES } from '../data/caseStudyData';

export interface ZoneVisualSnapshot {
  id: string;
  vwc: number;
  valveOpen: boolean;
  forecastDeferred: boolean;
  tone: 'optimal' | 'dry' | 'wet';
}

interface VineyardTerrainCanvasProps {
  zones: ZoneVisualSnapshot[];
  simHour: number;
  ambientTempC: number;
  rainForecastMm: number;
  isRaining: boolean;
  connectivity: 'online' | 'offline';
  onZoneClick: (zoneId: string) => void;
}

const TERRACE_GEOMETRY = [
  { x: 24, w: 174, topY: 96, elev: '412 m', short: 'Zone A' },
  { x: 210, w: 174, topY: 118, elev: '368 m', short: 'Zone B' },
  { x: 396, w: 174, topY: 140, elev: '324 m', short: 'Zone C' },
  { x: 582, w: 174, topY: 162, elev: '286 m', short: 'Zone D' },
];

const RAIN_DROPS = [
  { x: 90, y: 12, delay: '0s' },
  { x: 165, y: 24, delay: '0.25s' },
  { x: 245, y: 10, delay: '0.5s' },
  { x: 330, y: 18, delay: '0.15s' },
  { x: 420, y: 8, delay: '0.4s' },
  { x: 510, y: 22, delay: '0.65s' },
  { x: 605, y: 14, delay: '0.3s' },
  { x: 695, y: 20, delay: '0.55s' },
];

function getSkyPalette(hourOfDay: number, isRaining: boolean) {
  if (isRaining) {
    return { top: '#CBD5E1', bottom: '#E2E8F0', sunOpacity: 0.18 };
  }
  if (hourOfDay >= 6 && hourOfDay <= 9) {
    return { top: '#DCE8E2', bottom: '#F5F2EA', sunOpacity: 0.9 };
  }
  if (hourOfDay >= 10 && hourOfDay <= 16) {
    return { top: '#D8EBF4', bottom: '#F4F8F6', sunOpacity: 1 };
  }
  if (hourOfDay >= 17 && hourOfDay <= 20) {
    return { top: '#E8DFD5', bottom: '#F5EFE7', sunOpacity: 0.8 };
  }
  return { top: '#1E293B', bottom: '#334155', sunOpacity: 0.12 };
}

function getSoilColors(tone: 'optimal' | 'dry' | 'wet') {
  if (tone === 'dry') {
    return { fill: '#D9C2A3', rootTint: '#B45309', leaf: '#6B7F42' };
  }
  if (tone === 'wet') {
    return { fill: '#8BAEC2', rootTint: '#0369A1', leaf: '#1E5B45' };
  }
  return { fill: '#9CA99B', rootTint: '#14532D', leaf: '#166534' };
}

export function VineyardTerrainCanvas({
  zones,
  simHour,
  ambientTempC,
  rainForecastMm,
  isRaining,
  connectivity,
  onZoneClick,
}: VineyardTerrainCanvasProps) {
  const hourOfDay = simHour % 24;
  const isNight = hourOfDay < 6 || hourOfDay > 20;
  const sky = getSkyPalette(hourOfDay, isRaining);

  // Sun travels cleanly across the upper arc during daylight hours (06:00 -> 20:00)
  const dayProgress = Math.max(0, Math.min(1, (hourOfDay - 6) / 14));
  const sunX = 76 + dayProgress * 628;
  const sunY = 70 - Math.sin(dayProgress * Math.PI) * 44;

  const anyValveOpen = zones.some((z) => z.valveOpen);

  return (
    <div className="relative overflow-hidden rounded-md border border-[#E2E6E0] bg-[#F4F7F4]">
      <svg
        viewBox="0 0 780 264"
        className="block h-auto w-full select-none"
        role="img"
        aria-label="Interactive topographic cross-section of four vineyard irrigation zones"
      >
        <defs>
          <linearGradient id="vineyardSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sky.top} />
            <stop offset="100%" stopColor={sky.bottom} />
          </linearGradient>
        </defs>

        {/* Dynamic Sky Backdrop */}
        <rect x="0" y="0" width="780" height="264" fill="url(#vineyardSky)" />

        {/* Distant Ridge Silhouette */}
        <path
          d="M 0 118 Q 140 76 290 108 T 590 116 T 780 132 L 780 264 L 0 264 Z"
          fill={isNight ? '#273649' : '#E3E9E2'}
          opacity={0.7}
        />

        {/* Animated Sun / Moon Arc */}
        <motion.g
          animate={{ x: sunX, y: sunY, opacity: sky.sunOpacity }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          <circle
            cx="0"
            cy="0"
            r={ambientTempC >= 35 ? 20 : 15}
            fill={ambientTempC >= 35 ? '#F59E0B' : '#FBBF24'}
            opacity="0.24"
          />
          <circle
            cx="0"
            cy="0"
            r="9.5"
            fill={ambientTempC >= 35 ? '#D97706' : '#F59E0B'}
          />
        </motion.g>

        {/* Rain Clouds & Animated Rain Streaks */}
        {rainForecastMm >= 10 && (
          <g opacity={isRaining ? 0.92 : 0.45}>
            <g fill={isNight ? '#64748B' : '#94A3B8'}>
              <ellipse cx="185" cy="36" rx="44" ry="13" />
              <ellipse cx="212" cy="30" rx="28" ry="12" />
              <ellipse cx="520" cy="40" rx="52" ry="14" />
              <ellipse cx="554" cy="33" rx="30" ry="12" />
            </g>
            {isRaining &&
              RAIN_DROPS.map((drop, i) => (
                <line
                  key={i}
                  x1={drop.x}
                  y1={drop.y}
                  x2={drop.x - 5}
                  y2={drop.y + 18}
                  stroke="#0284C7"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  className="animate-rain"
                  style={{ animationDelay: drop.delay }}
                />
              ))}
          </g>
        )}

        {/* Top Corner Weather & Edge Telemetry Overlay */}
        <g>
          <text
            x="20"
            y="24"
            fill={isNight ? '#E2E8F0' : '#111827'}
            fontSize="10.5"
            fontWeight="600"
            fontFamily="IBM Plex Mono, monospace"
          >
            {ambientTempC}°C · {rainForecastMm} mm 24h
          </text>
          <text
            x="760"
            y="24"
            textAnchor="end"
            fill={
              connectivity === 'offline'
                ? '#B45309'
                : isNight
                  ? '#A7F3D0'
                  : '#14532D'
            }
            fontSize="10.5"
            fontWeight="600"
            fontFamily="IBM Plex Mono, monospace"
          >
            {connectivity === 'offline'
              ? 'EDGE AUTONOMOUS (OFFLINE)'
              : 'EDGE LOOP ACTIVE (< 50 ms)'}
          </text>
        </g>

        {/* Main Pressurized Drip Manifold Pipe */}
        <path
          d="M 10 100 L 196 100 L 210 122 L 382 122 L 396 144 L 568 144 L 582 166 L 762 166"
          fill="none"
          stroke="#94A3B8"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {anyValveOpen && (
          <path
            d="M 10 100 L 196 100 L 210 122 L 382 122 L 396 144 L 568 144 L 582 166 L 762 166"
            fill="none"
            stroke="#0284C7"
            strokeWidth="2.5"
            strokeDasharray="8 16"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-signal-flow"
          />
        )}

        {/* 4 Interactive Stepped Vineyard Terraces */}
        {TERRACE_GEOMETRY.map((geo, idx) => {
          const zState = zones[idx];
          const zCfg = TERRAIN_ZONES[idx];
          const colors = getSoilColors(zState.tone);
          const soilHeight = 250 - geo.topY;
          const moistureFillH = Math.max(
            18,
            Math.min(soilHeight - 10, ((zState.vwc - 10) / 38) * (soilHeight - 14))
          );

          return (
            <g
              key={zCfg.id}
              onClick={() => onZoneClick(zCfg.id)}
              className="cursor-pointer group"
              role="button"
              tabIndex={0}
              aria-label={`Toggle solenoid valve for ${zCfg.name}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onZoneClick(zCfg.id);
                }
              }}
            >
              {/* Stylized Grapevine Trellis Rows Above Terrace */}
              {[0, 1, 2].map((vineIdx) => {
                const vx = geo.x + 34 + vineIdx * 48;
                const vy = geo.topY;
                return (
                  <g key={vineIdx}>
                    <line
                      x1={vx}
                      y1={vy}
                      x2={vx}
                      y2={vy - 24}
                      stroke="#57534E"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <ellipse
                      cx={vx}
                      cy={vy - 22}
                      rx="14"
                      ry="8"
                      fill={colors.leaf}
                      opacity="0.92"
                    />
                    <ellipse
                      cx={vx - 6}
                      cy={vy - 25}
                      rx="7"
                      ry="5"
                      fill="#228B4E"
                      opacity="0.4"
                    />
                  </g>
                );
              })}

              {/* Trellis Wire */}
              <line
                x1={geo.x + 18}
                y1={geo.topY - 16}
                x2={geo.x + geo.w - 18}
                y2={geo.topY - 16}
                stroke="#78716C"
                strokeWidth="0.9"
                opacity="0.65"
              />

              {/* Underground Soil Block */}
              <rect
                x={geo.x}
                y={geo.topY}
                width={geo.w}
                height={soilHeight}
                rx="4"
                fill="#E7E5E0"
                stroke={zState.valveOpen ? '#0369A1' : '#C8CEC6'}
                strokeWidth={zState.valveOpen ? '1.75' : '1'}
              />

              {/* Dynamic Root-Zone Moisture Layer */}
              <motion.rect
                x={geo.x + 1}
                width={geo.w - 2}
                rx="3"
                animate={{
                  y: 249 - moistureFillH,
                  height: moistureFillH,
                  fill: colors.fill,
                }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                opacity="0.72"
              />

              {/* Soil Moisture Probe Sensor with Ripple */}
              <line
                x1={geo.x + geo.w - 22}
                y1={geo.topY - 8}
                x2={geo.x + geo.w - 22}
                y2={geo.topY + 34}
                stroke="#334155"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle
                cx={geo.x + geo.w - 22}
                cy={geo.topY + 24}
                r="4"
                fill="none"
                stroke={colors.rootTint}
                strokeWidth="1.2"
                className="animate-ripple"
              />
              <circle
                cx={geo.x + geo.w - 22}
                cy={geo.topY - 9}
                r="3"
                fill={zState.valveOpen ? '#0284C7' : '#14532D'}
              />

              {/* Solenoid Valve Node & Falling Drip Animation */}
              <rect
                x={geo.x + 10}
                y={geo.topY - 6}
                width="18"
                height="10"
                rx="2"
                fill={zState.valveOpen ? '#0369A1' : '#64748B'}
              />
              {zState.valveOpen &&
                [0, 1, 2].map((dropIdx) => {
                  const dx = geo.x + 34 + dropIdx * 48;
                  return (
                    <g key={dropIdx}>
                      <circle
                        cx={dx}
                        cy={geo.topY + 6}
                        r="2.4"
                        fill="#0284C7"
                        className="animate-drip"
                        style={{ animationDelay: `${dropIdx * 0.28}s` }}
                      />
                      <circle
                        cx={dx + 8}
                        cy={geo.topY + 4}
                        r="1.9"
                        fill="#0369A1"
                        className="animate-drip"
                        style={{ animationDelay: `${0.45 + dropIdx * 0.22}s` }}
                      />
                    </g>
                  );
                })}

              {/* Terrace Label & Live VWC Inside Lower Soil Band */}
              <text
                x={geo.x + 10}
                y="236"
                fill="#111827"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {geo.short} · {geo.elev}
              </text>
              <text
                x={geo.x + geo.w - 10}
                y="236"
                textAnchor="end"
                fill="#111827"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                {zState.vwc.toFixed(1)}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
