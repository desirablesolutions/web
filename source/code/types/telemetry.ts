export interface DonorStar {
  id: string;
  name: string;
  message?: string;
  amount: number;
  timestamp: string;
  x: number;
  y: number;
  z: number;
  hue: number;
  size: number;
}

export interface TelemetryData {
  amountRaised: number;
  goalAmount: number;
  donorCount: number;
  daysRemaining: number;
  lastUpdated: string;
  currency: string;
  causeTitle: string;
  founderCondition: string;
}

export interface ScrollState {
  scrollY: number;
  scrollVelocity: number;
  scrollProgress: number; // 0 to 1
  isScrolling: boolean;
  direction: number;
  frictionLock: boolean;
}

export interface ThemeMetrics {
  refractionStrength: number;
  glassBlur: number;
  warmthIndex: number; // 0 (cold slate/blue) to 1 (warm solar gold)
  pulseRate: number;
  highlightIntensity: number;
}

export interface AudioEngineState {
  initialized: boolean;
  playing: boolean;
  volume: number;
  heartbeatBpm: number;
  droneIntensity: number;
  symphonyProgress: number;
}
