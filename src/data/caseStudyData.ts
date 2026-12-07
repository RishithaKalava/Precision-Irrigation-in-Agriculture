export interface ArchitectureStage {
  id: 'sensors' | 'weather' | 'edge' | 'valves';
  step: string;
  title: string;
  shortSubtitle: string;
  role: string;
  inputs: string[];
  processing: string;
  outputSignal: string;
  resilienceNote: string;
  latencyLabel: string;
}

export interface TerrainZoneConfig {
  id: string;
  name: string;
  elevation: string;
  soilType: string;
  drainageFactor: number; // Higher = loses water faster
  exposureFactor: number; // Higher = greater ET loss
  minOptimalVwc: number;
  maxOptimalVwc: number;
  initialVwc: number;
  manualRisk: string;
}

export interface MonthlyWaterPoint {
  month: string;
  manualM3Ha: number;
  season1M3Ha: number;
  season2M3Ha: number;
}

export interface SeasonSummaryRow {
  period: string;
  controlMethod: string;
  waterM3Ha: number;
  deltaWater: string;
  yieldTonnesHa: number;
  yieldDelta: string;
  brixUniformity: string;
}

export interface LoopComparisonRow {
  dimension: string;
  localEdge: string;
  cloudRouted: string;
}

export const IMAGES = {
  heroVineyard: '/src/assets/images/hero_vineyard_terrain_1796648827423.jpg',
  fieldSensor: '/src/assets/images/field_sensor_drip_1796648825955.jpg',
  harvestYield: '/src/assets/images/vineyard_harvest_yield_1796648830546.jpg',
};

export const HERO_METRICS = [
  {
    value: '~30%',
    label: 'Water Usage Reduction',
    detail: 'Sustained across two full growing seasons',
  },
  {
    value: '0%',
    label: 'Measurable Yield Loss',
    detail: 'Harvest tonnage and fruit quality preserved',
  },
  {
    value: '< 50 ms',
    label: 'Local Actuation Loop',
    detail: 'On-site edge inference to valve pulse',
  },
  {
    value: 'Per Zone',
    label: 'Independent Valve Control',
    detail: 'Terrain-matched moisture thresholds',
  },
];

export const ARCHITECTURE_STAGES: ArchitectureStage[] = [
  {
    id: 'sensors',
    step: '01',
    title: 'Soil-Moisture Sensors',
    shortSubtitle: 'Root-zone VWC & tension',
    role: 'Continuously sample volumetric water content (VWC) and soil matric potential across distinct slope and soil-composition blocks at 30 cm and 60 cm root depths.',
    inputs: [
      'Dielectric permittivity at active root depth',
      'Sub-surface soil temperature compensation',
      'Multi-depth percolation rate differential',
    ],
    processing:
      'Local capacitance probes average readings every 60 seconds and transmit compact binary telemetry packets over sub-GHz field links to the block edge gateway.',
    outputSignal: 'Zone-indexed VWC (%) & soil water tension (kPa)',
    resilienceNote:
      'Battery-backed field nodes operate autonomously for multi-season intervals with automatic drift diagnostics.',
    latencyLabel: 'Local sub-GHz poll · 60 s cadence',
  },
  {
    id: 'weather',
    step: '02',
    title: 'Micro-Weather Stations',
    shortSubtitle: 'Local ET0 & rain forecast',
    role: 'Measure vineyard microclimate variables—solar radiation, wind velocity, ambient temperature, humidity, and rainfall—to calculate real-time evapotranspiration demand.',
    inputs: [
      'Pyranometer solar irradiance & wind anemometry',
      'Ambient dry-bulb temperature & relative humidity',
      'Tipping-bucket rain gauge & barometric trend',
    ],
    processing:
      'Computes localized Penman-Monteith reference evapotranspiration (ET0) and merges cached 24-hour precipitation forecasts whenever upstream backhaul is available.',
    outputSignal: 'Evapotranspiration rate (mm/h) & precipitation outlook',
    resilienceNote:
      'Local barometric and humidity trends sustain short-term evapotranspiration estimates even during cellular outages.',
    latencyLabel: 'Local weather bus · Real-time feed',
  },
  {
    id: 'edge',
    step: '03',
    title: 'Edge Controller',
    shortSubtitle: 'Threshold + Forecast Model',
    role: 'Executes the deterministic zone threshold rules alongside a lightweight moisture-depletion forecast model directly on site—deciding when, where, and how long to irrigate.',
    inputs: [
      'Per-zone root-zone moisture vectors',
      'Micro-weather ET0 demand & 24h rain probability',
      'Hydraulic line pressure & pump capacity limits',
    ],
    processing:
      'Evaluates each zone independently: opens valves when VWC drops below the terrain-specific lower bound, defers scheduled pulses if forecasted rainfall covers root deficit, and halts actuation before valley saturation.',
    outputSignal: 'Deterministic zone-level pulse width & valve commands',
    resilienceNote:
      'Because the control loop closes locally on the edge node, irrigation accuracy never depends on cloud round-trip latency or continuous rural internet.',
    latencyLabel: 'On-device decision · < 50 ms',
  },
  {
    id: 'valves',
    step: '04',
    title: 'Solenoid Valve Actuators',
    shortSubtitle: 'Per-zone hydraulic actuation',
    role: 'Latching hydraulic solenoid valves regulate drip-line manifolds per vineyard micro-zone, applying exact water volumes only where root-zone deficits exist.',
    inputs: [
      'Low-voltage DC latching pulse from Edge Controller',
      'Inline flow-meter verification pulses',
      'Manifold pressure safety interlock',
    ],
    processing:
      'Actuates zone drip emitters with zero continuous hold current, immediately closing the hydraulic loop when either target VWC is restored or maximum pulse duration elapses.',
    outputSignal: 'Targeted drip application (L/h per emitter) per zone',
    resilienceNote:
      'Hardware fail-closed watchdogs ensure valves automatically shut off if power is interrupted or line pressure drops unexpectedly.',
    latencyLabel: 'Direct wire / local bus · Immediate',
  },
];

export const TERRAIN_ZONES: TerrainZoneConfig[] = [
  {
    id: 'zone-a',
    name: 'Zone A — Upper Ridge',
    elevation: '412 m',
    soilType: 'Sandy Loam · Rapid Drainage',
    drainageFactor: 1.55,
    exposureFactor: 1.35,
    minOptimalVwc: 24,
    maxOptimalVwc: 34,
    initialVwc: 25,
    manualRisk: 'Chronically under-watered under uniform schedules',
  },
  {
    id: 'zone-b',
    name: 'Zone B — South Slope',
    elevation: '368 m',
    soilType: 'Gravelly Loam · High Solar Load',
    drainageFactor: 1.25,
    exposureFactor: 1.2,
    minOptimalVwc: 25,
    maxOptimalVwc: 35,
    initialVwc: 28,
    manualRisk: 'Afternoon moisture deficit during heatwaves',
  },
  {
    id: 'zone-c',
    name: 'Zone C — Mid Terrace',
    elevation: '324 m',
    soilType: 'Silt Loam · Balanced Retention',
    drainageFactor: 0.95,
    exposureFactor: 1.0,
    minOptimalVwc: 26,
    maxOptimalVwc: 36,
    initialVwc: 31,
    manualRisk: 'Baseline reference block for legacy manual timers',
  },
  {
    id: 'zone-d',
    name: 'Zone D — Lower Valley',
    elevation: '286 m',
    soilType: 'Heavy Clay · High Moisture Retention',
    drainageFactor: 0.52,
    exposureFactor: 0.78,
    minOptimalVwc: 26,
    maxOptimalVwc: 37,
    initialVwc: 35,
    manualRisk: 'Waterlogged & wasted runoff under uniform schedules',
  },
];

export const MONTHLY_WATER_DATA: MonthlyWaterPoint[] = [
  { month: 'Apr', manualM3Ha: 340, season1M3Ha: 215, season2M3Ha: 205 },
  { month: 'May', manualM3Ha: 580, season1M3Ha: 395, season2M3Ha: 385 },
  { month: 'Jun', manualM3Ha: 840, season1M3Ha: 590, season2M3Ha: 580 },
  { month: 'Jul', manualM3Ha: 1020, season1M3Ha: 735, season2M3Ha: 725 },
  { month: 'Aug', manualM3Ha: 940, season1M3Ha: 675, season2M3Ha: 665 },
  { month: 'Sep', manualM3Ha: 560, season1M3Ha: 385, season2M3Ha: 375 },
];

export const SEASON_SUMMARY_ROWS: SeasonSummaryRow[] = [
  {
    period: 'Baseline (Pre-Deployment)',
    controlMethod: 'Manual Uniform Schedule',
    waterM3Ha: 4280,
    deltaWater: 'Reference',
    yieldTonnesHa: 9.4,
    yieldDelta: 'Reference',
    brixUniformity: '±1.6° Brix across blocks',
  },
  {
    period: 'Growing Season 1',
    controlMethod: 'Edge Threshold + Forecast',
    waterM3Ha: 2995,
    deltaWater: '-30.0%',
    yieldTonnesHa: 9.5,
    yieldDelta: '+0.1 t/ha (No loss)',
    brixUniformity: '±0.7° Brix across blocks',
  },
  {
    period: 'Growing Season 2',
    controlMethod: 'Edge Threshold + Forecast',
    waterM3Ha: 2935,
    deltaWater: '-31.4%',
    yieldTonnesHa: 9.4,
    yieldDelta: '0.0 t/ha (No loss)',
    brixUniformity: '±0.6° Brix across blocks',
  },
];

export const LOOP_COMPARISON_ROWS: LoopComparisonRow[] = [
  {
    dimension: 'Sensor-to-Actuator Latency',
    localEdge: 'Under 50 ms on local field controller',
    cloudRouted: '800 ms – 15 s+ depending on rural cellular uplink',
  },
  {
    dimension: 'Seasonal Connectivity Drops',
    localEdge: 'Uninterrupted autonomous zone irrigation',
    cloudRouted: 'Missed valve shutoffs or fallback to blind timers',
  },
  {
    dimension: 'Hydraulic Safety & Overrun Risk',
    localEdge: 'Immediate local shutoff on flow or saturation limit',
    cloudRouted: 'Vulnerable to stale valve-open commands during link loss',
  },
  {
    dimension: 'Role of Cloud Infrastructure',
    localEdge: 'Asynchronous analytics, seasonal audit logs, forecast sync',
    cloudRouted: 'Single point of failure inside the critical control path',
  },
];
