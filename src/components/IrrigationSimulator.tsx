import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  CloudRain,
  Droplets,
  Flame,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Sun,
  Wifi,
} from 'lucide-react';
import { TERRAIN_ZONES, type TerrainZoneConfig } from '../data/caseStudyData';
import {
  VineyardTerrainCanvas,
  type ZoneVisualSnapshot,
} from './VineyardTerrainCanvas';

type ControlMode = 'edge' | 'manual';
type ConnectivityMode = 'online' | 'offline';
type ScenarioPreset = 'normal' | 'heatwave' | 'storm' | 'outage';

interface ZoneRuntimeState {
  id: string;
  vwc: number;
  valveOpen: boolean;
  forecastDeferred: boolean;
  waterAppliedLHa: number;
  stressSteps: number;
  excessSteps: number;
}

function createInitialZones(): ZoneRuntimeState[] {
  return TERRAIN_ZONES.map((z) => ({
    id: z.id,
    vwc: z.initialVwc,
    valveOpen: z.id === 'zone-a',
    forecastDeferred: false,
    waterAppliedLHa: z.id === 'zone-a' ? 140 : 0,
    stressSteps: 0,
    excessSteps: 0,
  }));
}

function getZoneStatus(
  vwc: number,
  config: TerrainZoneConfig
): { label: string; tone: 'optimal' | 'dry' | 'wet' } {
  if (vwc < config.minOptimalVwc - 1) {
    return { label: 'Dry', tone: 'dry' };
  }
  if (vwc > config.maxOptimalVwc + 2) {
    return { label: 'Saturated', tone: 'wet' };
  }
  return { label: 'Optimal', tone: 'optimal' };
}

export function IrrigationSimulator() {
  const [controlMode, setControlMode] = useState<ControlMode>('edge');
  const [connectivity, setConnectivity] = useState<ConnectivityMode>('online');
  const [ambientTempC, setAmbientTempC] = useState<number>(30);
  const [rainForecastMm, setRainForecastMm] = useState<number>(2);
  const [activePreset, setActivePreset] = useState<ScenarioPreset>('normal');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simHour, setSimHour] = useState<number>(8);
  const [zones, setZones] = useState<ZoneRuntimeState[]>(createInitialZones);
  const [manualBaselineLHa, setManualBaselineLHa] = useState<number>(880);

  const hourOfDay = simHour % 24;
  const isRaining =
    rainForecastMm >= 12 &&
    (hourOfDay === 14 || hourOfDay === 16 || hourOfDay === 18 || rainForecastMm >= 20);

  const advanceSimulationStep = useCallback(() => {
    setSimHour((prevHour) => {
      const nextHour = prevHour + 2;
      const nextClock = nextHour % 24;
      const diurnalFactor =
        nextClock >= 8 && nextClock <= 18
          ? 0.55 + Math.sin(((nextClock - 6) / 12) * Math.PI) * 0.95
          : 0.22;

      const tempMultiplier = Math.max(0.5, (ambientTempC - 12) / 18);
      const naturalRainBoost =
        rainForecastMm >= 12 &&
        (nextClock === 14 || nextClock === 16 || nextClock === 18 || rainForecastMm >= 20)
          ? rainForecastMm * 0.2
          : 0;

      const manualWindowActive =
        nextClock === 6 || nextClock === 8 || nextClock === 18;
      const manualPulseLHa = manualWindowActive ? 220 : 0;

      setManualBaselineLHa((prev) => prev + manualPulseLHa * TERRAIN_ZONES.length);

      setZones((prevZones) =>
        prevZones.map((zoneState, idx) => {
          const cfg = TERRAIN_ZONES[idx];
          const evapLoss =
            1.15 *
            cfg.drainageFactor *
            cfg.exposureFactor *
            diurnalFactor *
            tempMultiplier;

          let projectedVwc = zoneState.vwc - evapLoss + naturalRainBoost;
          let valveOpen = false;
          let forecastDeferred = false;
          let appliedThisStep = 0;

          if (controlMode === 'manual') {
            valveOpen = manualWindowActive;
            if (valveOpen) {
              const gain = 4.6 / (0.65 + cfg.drainageFactor * 0.35);
              projectedVwc += gain;
              appliedThisStep = manualPulseLHa;
            }
          } else {
            const forecastCoversDeficit =
              rainForecastMm >= 10 && projectedVwc > cfg.minOptimalVwc - 2.5;

            if (projectedVwc <= cfg.minOptimalVwc + 1.4) {
              if (forecastCoversDeficit) {
                valveOpen = false;
                forecastDeferred = true;
              } else {
                valveOpen = true;
                const targetMid = (cfg.minOptimalVwc + cfg.maxOptimalVwc) / 2;
                const deficit = Math.max(2.2, targetMid - projectedVwc);
                const appliedGain = Math.min(5.2, deficit);
                projectedVwc += appliedGain;
                appliedThisStep = Math.round(appliedGain * 42);
              }
            }
          }

          const clampedVwc = Math.max(
            12,
            Math.min(48, Number(projectedVwc.toFixed(1)))
          );
          const isDry = clampedVwc < cfg.minOptimalVwc - 1;
          const isWet = clampedVwc > cfg.maxOptimalVwc + 2;

          return {
            ...zoneState,
            vwc: clampedVwc,
            valveOpen,
            forecastDeferred,
            waterAppliedLHa: zoneState.waterAppliedLHa + appliedThisStep,
            stressSteps: zoneState.stressSteps + (isDry ? 1 : 0),
            excessSteps: zoneState.excessSteps + (isWet ? 1 : 0),
          };
        })
      );

      return nextHour;
    });
  }, [ambientTempC, controlMode, rainForecastMm]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      advanceSimulationStep();
    }, 1150);
    return () => window.clearInterval(timer);
  }, [isPlaying, advanceSimulationStep]);

  const handleToggleZoneValve = (zoneId: string) => {
    setZones((prev) =>
      prev.map((z) => {
        if (z.id !== zoneId) return z;
        const nextOpen = !z.valveOpen;
        return {
          ...z,
          valveOpen: nextOpen,
          forecastDeferred: false,
          vwc: nextOpen
            ? Math.min(48, Number((z.vwc + 2.4).toFixed(1)))
            : z.vwc,
          waterAppliedLHa: nextOpen
            ? z.waterAppliedLHa + 110
            : z.waterAppliedLHa,
        };
      })
    );
  };

  const applyPreset = (preset: ScenarioPreset) => {
    setActivePreset(preset);
    if (preset === 'normal') {
      setAmbientTempC(29);
      setRainForecastMm(2);
      setConnectivity('online');
    } else if (preset === 'heatwave') {
      setAmbientTempC(39);
      setRainForecastMm(0);
      setConnectivity('online');
    } else if (preset === 'storm') {
      setAmbientTempC(21);
      setRainForecastMm(20);
      setConnectivity('online');
    } else if (preset === 'outage') {
      setAmbientTempC(34);
      setRainForecastMm(0);
      setConnectivity('offline');
    }
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setSimHour(8);
    setZones(createInitialZones());
    setManualBaselineLHa(880);
    setActivePreset('normal');
    setAmbientTempC(30);
    setRainForecastMm(2);
    setConnectivity('online');
  };

  const handleModeSwitch = (mode: ControlMode) => {
    setControlMode(mode);
    setSimHour(8);
    setZones(createInitialZones());
    setManualBaselineLHa(880);
    setIsPlaying(true);
  };

  const totalWaterApplied = zones.reduce((acc, z) => acc + z.waterAppliedLHa, 0);
  const totalAnomalies = zones.reduce(
    (acc, z) => acc + z.stressSteps + z.excessSteps,
    0
  );
  const activeValvesCount = zones.filter((z) => z.valveOpen).length;

  const dayNumber = Math.floor(simHour / 24) + 1;
  const clockHour = String(hourOfDay).padStart(2, '0');

  const savingsPct =
    manualBaselineLHa > 0 && controlMode === 'edge'
      ? Math.max(
          0,
          Math.min(
            55,
            Math.round(
              ((manualBaselineLHa - totalWaterApplied) / manualBaselineLHa) *
                100
            )
          )
        )
      : controlMode === 'manual'
        ? 0
        : 30;

  const terrainSnapshots: ZoneVisualSnapshot[] = zones.map((z, idx) => ({
    id: z.id,
    vwc: z.vwc,
    valveOpen: z.valveOpen,
    forecastDeferred: z.forecastDeferred,
    tone: getZoneStatus(z.vwc, TERRAIN_ZONES[idx]).tone,
  }));

  return (
    <div className="rounded-lg border border-[#E2E6E0] bg-white overflow-hidden">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6E0] px-6 py-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Animated Mode Segmented Control */}
          <div
            role="group"
            aria-label="Irrigation mode"
            className="relative inline-flex rounded-md bg-[#F2F4F1] p-1"
          >
            {(['edge', 'manual'] as const).map((mode) => {
              const active = controlMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleModeSwitch(mode)}
                  className={`relative z-10 min-h-[36px] cursor-pointer rounded px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                    active
                      ? mode === 'edge'
                        ? 'text-[#14532D]'
                        : 'text-[#111827]'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="controlModeTab"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded bg-white shadow-xs"
                    />
                  )}
                  {mode === 'edge' ? 'Edge Auto' : 'Manual Timer'}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs text-[#4B5563] tabular-nums">
            Day {dayNumber} · {clockHour}:00
          </span>
        </div>

        {/* Scenario Quick Triggers + Playback */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition-transform duration-150 hover:bg-[#166534] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Play
              </>
            )}
          </button>

          <button
            type="button"
            onClick={advanceSimulationStep}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E6E0] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F2F4F1] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            <StepForward className="h-3.5 w-3.5 text-[#4B5563]" />
            +2h
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E6E0] bg-white px-3.5 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F2F4F1] hover:text-[#111827] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Main Two-Column Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Live Animated Topographic Vineyard + Zone Gauges */}
        <div className="p-6 lg:col-span-8 lg:border-r lg:border-[#E2E6E0] space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-xl font-medium text-[#111827]">
              Live Vineyard Terrain &amp; Valves
            </h2>
            <span className="font-mono text-xs text-[#0369A1] tabular-nums">
              {activeValvesCount} / 4 valves open · Click any terrace to toggle
            </span>
          </div>

          {/* Animated SVG Hillside Cross-Section */}
          <VineyardTerrainCanvas
            zones={terrainSnapshots}
            simHour={simHour}
            ambientTempC={ambientTempC}
            rainForecastMm={rainForecastMm}
            isRaining={isRaining}
            connectivity={connectivity}
            onZoneClick={handleToggleZoneValve}
          />

          {/* Compact Synchronized Zone Gauges */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TERRAIN_ZONES.map((cfg, idx) => {
              const runtime = zones[idx];
              const status = getZoneStatus(runtime.vwc, cfg);
              const barPct = Math.min(1, Math.max(0, runtime.vwc / 48));
              const optimalStartPct = (cfg.minOptimalVwc / 48) * 100;
              const optimalWidthPct =
                ((cfg.maxOptimalVwc - cfg.minOptimalVwc) / 48) * 100;

              return (
                <div
                  key={cfg.id}
                  className={`rounded-md border p-3.5 transition-colors duration-200 ${
                    runtime.valveOpen
                      ? 'border-[#0369A1]/50 bg-[#0369A1]/[0.02]'
                      : 'border-[#E2E6E0] bg-[#F9FAF8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#111827]">
                        {cfg.name}
                      </div>
                      <div className="text-[11px] text-[#6B7280]">
                        {cfg.elevation} · {cfg.soilType.split(' · ')[0]}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleZoneValve(cfg.id)}
                      className={`inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded border px-2 py-1 font-mono text-[11px] transition-all active:scale-[0.96] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                        runtime.valveOpen
                          ? 'border-[#0369A1] bg-[#0369A1] font-semibold text-white'
                          : 'border-[#E2E6E0] bg-white text-[#4B5563] hover:border-[#9CA3AF]'
                      }`}
                    >
                      <Droplets className="h-3 w-3" />
                      {runtime.valveOpen
                        ? 'Open'
                        : runtime.forecastDeferred
                          ? 'Deferred'
                          : 'Closed'}
                    </button>
                  </div>

                  {/* Animated Moisture Bar */}
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative h-2.5 flex-1 overflow-hidden rounded-sm bg-[#E5E9E4]">
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 border-x border-[#14532D]/40 bg-[#14532D]/12"
                        style={{
                          left: `${optimalStartPct}%`,
                          width: `${optimalWidthPct}%`,
                        }}
                      />
                      <motion.div
                        className={`h-full origin-left ${
                          status.tone === 'dry'
                            ? 'bg-[#B45309]'
                            : status.tone === 'wet'
                              ? 'bg-[#0369A1]'
                              : 'bg-[#14532D]'
                        }`}
                        animate={{ scaleX: barPct }}
                        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#111827] tabular-nums">
                      {runtime.vwc.toFixed(1)}%
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        status.tone === 'optimal'
                          ? 'text-[#14532D]'
                          : status.tone === 'dry'
                            ? 'text-[#B45309]'
                            : 'text-[#0369A1]'
                      }`}
                    >
                      {status.tone === 'optimal' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {status.label}
                    </span>
                    <span className="font-mono text-[#6B7280] tabular-nums">
                      {runtime.waterAppliedLHa.toLocaleString()} L/ha
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Interactive Scenarios, Sliders, Link & Metrics */}
        <div className="flex flex-col justify-between bg-[#F9FAF8] p-6 lg:col-span-4">
          <div className="space-y-6">
            {/* One-Click Field Scenarios */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#111827]">
                Field Scenarios
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'normal' as const, label: 'Normal Day', icon: Sun },
                  { id: 'heatwave' as const, label: 'Heatwave', icon: Flame },
                  { id: 'storm' as const, label: 'Rain Storm', icon: CloudRain },
                  { id: 'outage' as const, label: 'Net Outage', icon: CloudOff },
                ].map((preset) => {
                  const Icon = preset.icon;
                  const active = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.id)}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                        active
                          ? 'border-[#14532D] bg-[#14532D] text-white'
                          : 'border-[#E2E6E0] bg-white text-[#374151] hover:border-[#9CA3AF]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ambient Temperature */}
            <div className="space-y-2 pt-2 border-t border-[#E2E6E0]">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="sim-temp-slider"
                  className="font-medium text-[#111827]"
                >
                  Temperature
                </label>
                <span className="font-mono font-semibold text-[#111827] tabular-nums">
                  {ambientTempC} °C
                </span>
              </div>
              <input
                id="sim-temp-slider"
                type="range"
                min={18}
                max={40}
                step={1}
                value={ambientTempC}
                onChange={(e) => setAmbientTempC(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#14532D]"
              />
              <div className="flex justify-between font-mono text-[11px] text-[#6B7280] tabular-nums">
                <span>18 °C</span>
                <span>29 °C</span>
                <span>40 °C</span>
              </div>
            </div>

            {/* 24h Rain Forecast */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="sim-rain-slider"
                  className="font-medium text-[#111827]"
                >
                  24h Rain Forecast
                </label>
                <span className="font-mono font-semibold text-[#0369A1] tabular-nums">
                  {rainForecastMm} mm
                </span>
              </div>
              <input
                id="sim-rain-slider"
                type="range"
                min={0}
                max={24}
                step={2}
                value={rainForecastMm}
                onChange={(e) => setRainForecastMm(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#0369A1]"
              />
              <div className="flex justify-between font-mono text-[11px] text-[#6B7280] tabular-nums">
                <span>0 mm</span>
                <span>10 mm</span>
                <span>24 mm</span>
              </div>
            </div>

            {/* Connectivity Toggle */}
            <div className="space-y-2.5 pt-2 border-t border-[#E2E6E0]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#111827]">Cloud Link</span>
                <span className="font-mono text-[11px] text-[#14532D]">
                  {connectivity === 'offline' ? 'Edge Autonomous' : 'Synced'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConnectivity('online')}
                  className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                    connectivity === 'online'
                      ? 'border-[#14532D] bg-white text-[#14532D]'
                      : 'border-[#E2E6E0] bg-transparent text-[#4B5563] hover:bg-white'
                  }`}
                >
                  <Wifi className="h-3.5 w-3.5" />
                  Online
                </button>
                <button
                  type="button"
                  onClick={() => setConnectivity('offline')}
                  className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                    connectivity === 'offline'
                      ? 'border-[#B45309] bg-white text-[#B45309]'
                      : 'border-[#E2E6E0] bg-transparent text-[#4B5563] hover:bg-white'
                  }`}
                >
                  <CloudOff className="h-3.5 w-3.5" />
                  Offline
                </button>
              </div>
            </div>
          </div>

          {/* Numeric Readout */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E2E6E0] pt-5">
            <div>
              <div className="text-[11px] text-[#6B7280]">Water Applied</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[#111827] tabular-nums">
                {totalWaterApplied.toLocaleString()} L/ha
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#6B7280]">Water Saved</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[#14532D] tabular-nums">
                {controlMode === 'edge' ? `~${savingsPct}%` : '0%'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#6B7280]">Alerts</div>
              <div
                className={`mt-0.5 font-mono text-base font-semibold tabular-nums ${
                  totalAnomalies > 0 ? 'text-[#B45309]' : 'text-[#14532D]'
                }`}
              >
                {totalAnomalies}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#6B7280]">Loop Latency</div>
              <div className="mt-0.5 font-mono text-base font-semibold text-[#0369A1] tabular-nums">
                {controlMode === 'edge' ? '38 ms' : 'Manual'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
