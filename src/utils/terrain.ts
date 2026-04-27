import { CellType, WeatherType, AgentType, AgentPersonality, EnvironmentState, DisasterEvent } from '../types';

export const CELL_COLORS: Record<CellType, string> = {
  road: '#1a1a2e',
  building: '#0f0f1a',
  obstacle: '#2d132c',
  'traffic-light': '#ff8800',
  flyover: '#00f3ff',
  tunnel: '#4a1942',
  water: '#1e3a5f',
  park: '#0d3b2e',
  accident: '#ff0000',
  construction: '#ffaa00',
  start: '#00ff00',
  end: '#ff00ff',
  disaster: '#ff3333',
  crowd: '#ff6600',
};

export const CELL_GLOW: Record<CellType, string> = {
  road: '',
  building: '',
  obstacle: '',
  'traffic-light': '0 0 8px #ff8800',
  flyover: '0 0 12px #00f3ff',
  tunnel: '0 0 8px #4a1942',
  water: '0 0 8px #1e3a5f',
  park: '0 0 6px #0d3b2e',
  accident: '0 0 15px #ff0000',
  construction: '0 0 10px #ffaa00',
  start: '0 0 15px #00ff00',
  end: '0 0 15px #ff00ff',
  disaster: '0 0 20px #ff3333',
  crowd: '0 0 12px #ff6600',
};

export const WEATHER_EFFECTS: Record<WeatherType, {
  label: string;
  speedMultiplier: number;
  visibility: number;
  color: string;
}> = {
  clear: { label: 'Clear Sky', speedMultiplier: 1, visibility: 1, color: '#87ceeb' },
  rain: { label: 'Rain', speedMultiplier: 0.7, visibility: 0.8, color: '#4a5568' },
  fog: { label: 'Fog', speedMultiplier: 0.5, visibility: 0.4, color: '#a0aec0' },
  snow: { label: 'Snow', speedMultiplier: 0.4, visibility: 0.6, color: '#e2e8f0' },
  storm: { label: 'Storm', speedMultiplier: 0.3, visibility: 0.3, color: '#2d3748' },
};

export const AGENT_CONFIGS: Record<AgentType, {
  label: string;
  color: string;
  icon: string;
  baseSpeed: number;
  personality: AgentPersonality;
}> = {
  ambulance: {
    label: 'Ambulance',
    color: '#ff0000',
    icon: '🚑',
    baseSpeed: 2.5,
    personality: {
      name: 'Emergency Responder',
      priority: 'speed',
      avoidTypes: ['accident', 'crowd', 'construction', 'disaster'],
      preferTypes: ['road', 'flyover'],
      speedMultiplier: 2.5,
      riskTolerance: 0.9,
    },
  },
  tourist: {
    label: 'Tourist',
    color: '#ffaa00',
    icon: '📸',
    baseSpeed: 0.8,
    personality: {
      name: 'Sightseer',
      priority: 'scenic',
      avoidTypes: ['accident', 'construction', 'disaster'],
      preferTypes: ['park', 'road', 'water'],
      speedMultiplier: 0.8,
      riskTolerance: 0.3,
    },
  },
  delivery: {
    label: 'Delivery Bot',
    color: '#00ff00',
    icon: '📦',
    baseSpeed: 1,
    personality: {
      name: 'Energy Optimizer',
      priority: 'energy',
      avoidTypes: ['accident', 'crowd', 'construction'],
      preferTypes: ['road', 'tunnel'],
      speedMultiplier: 1,
      riskTolerance: 0.5,
    },
  },
  police: {
    label: 'Police',
    color: '#0088ff',
    icon: '🚔',
    baseSpeed: 1.8,
    personality: {
      name: 'Safety Enforcer',
      priority: 'safety',
      avoidTypes: ['accident', 'disaster', 'crowd'],
      preferTypes: ['road', 'flyover'],
      speedMultiplier: 1.8,
      riskTolerance: 0.2,
    },
  },
  drone: {
    label: 'Drone',
    color: '#bc13fe',
    icon: '🚁',
    baseSpeed: 3,
    personality: {
      name: 'Aerial Navigator',
      priority: 'aerial',
      avoidTypes: ['disaster'],
      preferTypes: ['road', 'park', 'water'],
      speedMultiplier: 3,
      riskTolerance: 0.7,
    },
  },
};

export const DISASTER_TYPES = [
  { type: 'fire' as const, label: '🔥 Fire', color: '#ff3333', radius: 3 },
  { type: 'flood' as const, label: '🌊 Flood', color: '#3366ff', radius: 4 },
  { type: 'accident' as const, label: '💥 Accident', color: '#ff6600', radius: 2 },
  { type: 'construction' as const, label: '🚧 Construction', color: '#ffaa00', radius: 2 },
  { type: 'crowd' as const, label: '👥 Crowd', color: '#ff8800', radius: 3 },
];

export function createDefaultEnvironment(): EnvironmentState {
  return {
    weather: 'clear',
    timeOfDay: 'day',
    activeDisasters: [],
    trafficDensity: 0.2,
    globalCongestion: 0,
  };
}

export function createDisasterEvent(
  type: DisasterEvent['type'],
  center: { x: number; y: number },
  radius: number = 3,
  severity: number = 1
): DisasterEvent {
  return {
    id: `disaster-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    center,
    radius,
    severity,
    active: true,
  };
}

export function getTraversalCost(
  cellType: CellType,
  weather: WeatherType,
  congestion: number
): number {
  let baseCost = 1;
  
  const typeCosts: Record<CellType, number> = {
    road: 1,
    building: Infinity,
    obstacle: Infinity,
    'traffic-light': 2,
    flyover: 0.8,
    tunnel: 1.2,
    water: Infinity,
    park: 1.5,
    accident: 10,
    construction: 5,
    start: 1,
    end: 1,
    disaster: 20,
    crowd: 8,
  };

  baseCost = typeCosts[cellType] ?? 1;
  
  if (baseCost === Infinity) return Infinity;

  const weatherMultipliers: Record<WeatherType, number> = {
    clear: 1,
    rain: 1.3,
    fog: 1.5,
    snow: 2,
    storm: 2.5,
  };

  return baseCost * weatherMultipliers[weather] * (1 + congestion * 3);
}

