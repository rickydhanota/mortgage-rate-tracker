export type RateDirection = 'INCREASING' | 'DECREASING' | 'STABLE';
export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type ActionSuggestion = 'LOCK' | 'FLOAT' | 'MONITOR';

export interface MortgageRateSnapshot {
  date: string;
  rate30yr: number;
  rate15yr: number;
  rate5arm: number;
  rate7arm: number;
  weekOverWeek: number;
}

export interface TreasuryData {
  date: string;
  yield10yr: number;
  yield2yr: number;
  yield30yr: number;
  spread: number; // 10yr - 2yr spread
}

export interface MBSData {
  date: string;
  price: number;
  change: number;
  changePercent: number;
  coupon: string; // e.g. "6.0%"
}

export interface EconomicIndicator {
  name: string;
  actual: number;
  forecast: number;
  previous: number;
  unit: string;
  impact: 'BULLISH_RATES' | 'BEARISH_RATES' | 'NEUTRAL';
  weight: number;
  date: string;
}

export interface NewsEvent {
  id: string;
  date: string;
  headline: string;
  source: string;
  impact: 'HIGH' | 'MEDIUM' | 'LOW';
  direction: 'UP' | 'DOWN' | 'NEUTRAL';
  summary: string;
  tags: string[];
}

export interface ScoreComponent {
  factor: string;
  signal: string;
  score: number; // -2 to +2 (negative = downward pressure, positive = upward pressure)
  weight: number;
  explanation: string;
}

export interface RateTrendScore {
  compositeScore: number; // -100 to +100
  direction: RateDirection;
  confidence: ConfidenceLevel;
  action: ActionSuggestion;
  components: ScoreComponent[];
  explanation: string;
  borrowerExplanation: string;
  talkingPoints: string[];
  calculatedAt: string;
}

export interface MarketSummary {
  currentRate30yr: number;
  rateChange24h: number;
  rateChangeWeek: number;
  rateChangeMonth: number;
  trend: RateTrendScore;
  lastUpdated: string;
}

export interface BorrowerScenario {
  loanAmount: number;
  propertyValue: number;
  creditScore: number;
  loanType: '30yr_fixed' | '15yr_fixed' | '5_1_arm' | '7_1_arm';
  purpose: 'purchase' | 'refinance' | 'cash_out_refi';
  timeline: 'immediate' | '30_days' | '60_days' | '90_days' | 'exploring';
}

export interface ScenarioAnalysis {
  scenario: BorrowerScenario;
  currentRate: number;
  projectedRate: number;
  monthlyPaymentNow: number;
  monthlyPaymentProjected: number;
  monthlySavingsIfFloat: number;
  recommendation: ActionSuggestion;
  explanation: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface StockMarketData {
  date: string;
  sp500: number;
  sp500Change: number;
  dow: number;
  dowChange: number;
  nasdaq: number;
  nasdaqChange: number;
  vix: number;
}

export interface InflationData {
  date: string;
  cpi: number;
  cpiYoY: number;
  coreCpi: number;
  pce: number;
  pceYoY: number;
}

export interface UpcomingEvent {
  id: string;
  date: string;
  title: string;
  type: 'FED_MEETING' | 'CPI_RELEASE' | 'JOBS_REPORT' | 'GDP_RELEASE' | 'OTHER';
  expectedImpact: 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
}

export interface Alert {
  id: string;
  type: 'RATE_CHANGE' | 'SCORE_THRESHOLD' | 'NEWS_EVENT';
  threshold?: number;
  direction?: 'ABOVE' | 'BELOW';
  enabled: boolean;
  createdAt: string;
  lastTriggered?: string;
  message: string;
}
