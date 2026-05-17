import {
  MortgageRateSnapshot,
  TreasuryData,
  MBSData,
  EconomicIndicator,
  NewsEvent,
  StockMarketData,
  InflationData,
  UpcomingEvent,
  Alert,
} from './types';

// Helper to generate dates going back N days from a reference date
function daysAgo(n: number): string {
  const d = new Date('2026-05-16');
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

// ── Mortgage Rates (90 days, trending slightly downward) ──────────────────────
export const mortgageRates: MortgageRateSnapshot[] = Array.from({ length: 90 }, (_, i) => {
  const dayIndex = 89 - i; // 0 = oldest, 89 = today
  const progress = dayIndex / 89; // 0→1

  // 30yr: starts 6.88, ends ~6.62 with noise
  const base30 = 6.88 - progress * 0.26;
  const noise30 = (Math.sin(dayIndex * 0.4) * 0.04 + Math.cos(dayIndex * 0.7) * 0.02);
  const rate30yr = Math.round((base30 + noise30) * 1000) / 1000;

  const rate15yr = Math.round((rate30yr - 0.55 + Math.sin(dayIndex * 0.3) * 0.02) * 1000) / 1000;
  const rate5arm = Math.round((rate30yr - 0.75 + Math.cos(dayIndex * 0.5) * 0.03) * 1000) / 1000;
  const rate7arm = Math.round((rate30yr - 0.6 + Math.sin(dayIndex * 0.6) * 0.02) * 1000) / 1000;

  return {
    date: daysAgo(89 - dayIndex),
    rate30yr,
    rate15yr,
    rate5arm,
    rate7arm,
    weekOverWeek: dayIndex >= 7
      ? Math.round((rate30yr - (6.88 - ((dayIndex - 7) / 89) * 0.26)) * 1000) / 1000
      : 0,
  };
});

// ── Treasury Yields (90 days) ─────────────────────────────────────────────────
export const treasuryData: TreasuryData[] = Array.from({ length: 90 }, (_, i) => {
  const dayIndex = 89 - i;
  const progress = dayIndex / 89;

  const yield10yr = Math.round((4.52 - progress * 0.22 + Math.sin(dayIndex * 0.35) * 0.06) * 100) / 100;
  const yield2yr = Math.round((4.78 - progress * 0.18 + Math.cos(dayIndex * 0.4) * 0.05) * 100) / 100;
  const yield30yr = Math.round((4.68 - progress * 0.2 + Math.sin(dayIndex * 0.28) * 0.07) * 100) / 100;
  const spread = Math.round((yield10yr - yield2yr) * 100) / 100;

  return {
    date: daysAgo(89 - dayIndex),
    yield10yr,
    yield2yr,
    yield30yr,
    spread,
  };
});

// ── MBS Data (90 days) ────────────────────────────────────────────────────────
export const mbsData: MBSData[] = Array.from({ length: 90 }, (_, i) => {
  const dayIndex = 89 - i;
  const progress = dayIndex / 89;

  // MBS prices: rising trend as rates fall (inverse relationship)
  const price = Math.round((98.25 + progress * 1.2 + Math.sin(dayIndex * 0.45) * 0.3) * 100) / 100;
  const prevPrice = dayIndex > 0
    ? Math.round((98.25 + ((dayIndex - 1) / 89) * 1.2 + Math.sin((dayIndex - 1) * 0.45) * 0.3) * 100) / 100
    : price;
  const change = Math.round((price - prevPrice) * 100) / 100;
  const changePercent = Math.round((change / prevPrice) * 10000) / 100;

  return {
    date: daysAgo(89 - dayIndex),
    price,
    change,
    changePercent,
    coupon: '6.0%',
  };
});

// ── Inflation Data (monthly, 12 months) ───────────────────────────────────────
export const inflationData: InflationData[] = [
  { date: '2025-05-01', cpi: 315.2, cpiYoY: 3.4, coreCpi: 3.6, pce: 2.9, pceYoY: 3.1 },
  { date: '2025-06-01', cpi: 315.8, cpiYoY: 3.3, coreCpi: 3.5, pce: 2.85, pceYoY: 3.0 },
  { date: '2025-07-01', cpi: 316.3, cpiYoY: 3.2, coreCpi: 3.4, pce: 2.8, pceYoY: 2.9 },
  { date: '2025-08-01', cpi: 316.9, cpiYoY: 3.1, coreCpi: 3.3, pce: 2.75, pceYoY: 2.85 },
  { date: '2025-09-01', cpi: 317.4, cpiYoY: 3.0, coreCpi: 3.2, pce: 2.7, pceYoY: 2.8 },
  { date: '2025-10-01', cpi: 317.8, cpiYoY: 2.9, coreCpi: 3.1, pce: 2.65, pceYoY: 2.75 },
  { date: '2025-11-01', cpi: 318.2, cpiYoY: 2.8, coreCpi: 3.0, pce: 2.6, pceYoY: 2.7 },
  { date: '2025-12-01', cpi: 318.7, cpiYoY: 2.7, coreCpi: 2.9, pce: 2.55, pceYoY: 2.65 },
  { date: '2026-01-01', cpi: 319.1, cpiYoY: 2.7, coreCpi: 2.9, pce: 2.5, pceYoY: 2.6 },
  { date: '2026-02-01', cpi: 319.4, cpiYoY: 2.6, coreCpi: 2.8, pce: 2.45, pceYoY: 2.55 },
  { date: '2026-03-01', cpi: 319.8, cpiYoY: 2.5, coreCpi: 2.7, pce: 2.4, pceYoY: 2.5 },
  { date: '2026-04-01', cpi: 320.1, cpiYoY: 2.4, coreCpi: 2.6, pce: 2.35, pceYoY: 2.45 },
];

// ── Stock Market Data (90 days) ───────────────────────────────────────────────
export const stockMarketData: StockMarketData[] = Array.from({ length: 90 }, (_, i) => {
  const dayIndex = 89 - i;
  const progress = dayIndex / 89;

  const sp500 = Math.round((5420 + progress * 280 + Math.sin(dayIndex * 0.3) * 85) * 10) / 10;
  const dow = Math.round((42800 + progress * 2100 + Math.sin(dayIndex * 0.28) * 650) * 10) / 10;
  const nasdaq = Math.round((17200 + progress * 950 + Math.sin(dayIndex * 0.35) * 310) * 10) / 10;
  const vix = Math.round((16.5 - progress * 3.5 + Math.abs(Math.sin(dayIndex * 0.5)) * 4.5) * 10) / 10;

  const prevSp500 = dayIndex > 0 ? 5420 + ((dayIndex - 1) / 89) * 280 + Math.sin((dayIndex - 1) * 0.3) * 85 : sp500;

  return {
    date: daysAgo(89 - dayIndex),
    sp500,
    sp500Change: Math.round((sp500 - prevSp500) * 10) / 10,
    dow,
    dowChange: Math.round((dow - (dayIndex > 0 ? 42800 + ((dayIndex - 1) / 89) * 2100 : dow)) * 10) / 10,
    nasdaq,
    nasdaqChange: Math.round((nasdaq - (dayIndex > 0 ? 17200 + ((dayIndex - 1) / 89) * 950 : nasdaq)) * 10) / 10,
    vix,
  };
});

// ── Economic Indicators ───────────────────────────────────────────────────────
export const economicIndicators: EconomicIndicator[] = [
  {
    name: 'CPI (YoY)',
    actual: 2.4,
    forecast: 2.5,
    previous: 2.5,
    unit: '%',
    impact: 'BEARISH_RATES',
    weight: 0.2,
    date: '2026-04-10',
  },
  {
    name: 'Core CPI (YoY)',
    actual: 2.6,
    forecast: 2.7,
    previous: 2.7,
    unit: '%',
    impact: 'BEARISH_RATES',
    weight: 0.18,
    date: '2026-04-10',
  },
  {
    name: 'PCE (YoY)',
    actual: 2.35,
    forecast: 2.4,
    previous: 2.4,
    unit: '%',
    impact: 'BEARISH_RATES',
    weight: 0.15,
    date: '2026-04-25',
  },
  {
    name: 'Non-Farm Payrolls',
    actual: 185000,
    forecast: 195000,
    previous: 208000,
    unit: 'jobs',
    impact: 'BEARISH_RATES',
    weight: 0.1,
    date: '2026-05-02',
  },
  {
    name: 'Unemployment Rate',
    actual: 4.1,
    forecast: 4.0,
    previous: 3.9,
    unit: '%',
    impact: 'BEARISH_RATES',
    weight: 0.08,
    date: '2026-05-02',
  },
  {
    name: 'GDP Growth (QoQ)',
    actual: 2.1,
    forecast: 2.3,
    previous: 2.4,
    unit: '%',
    impact: 'BEARISH_RATES',
    weight: 0.12,
    date: '2026-04-30',
  },
  {
    name: 'ISM Manufacturing',
    actual: 49.2,
    forecast: 50.1,
    previous: 50.3,
    unit: 'index',
    impact: 'BEARISH_RATES',
    weight: 0.06,
    date: '2026-05-01',
  },
  {
    name: 'Consumer Confidence',
    actual: 98.5,
    forecast: 101.0,
    previous: 103.2,
    unit: 'index',
    impact: 'BEARISH_RATES',
    weight: 0.05,
    date: '2026-04-29',
  },
  {
    name: 'Retail Sales (MoM)',
    actual: 0.2,
    forecast: 0.4,
    previous: 0.5,
    unit: '%',
    impact: 'BEARISH_RATES',
    weight: 0.06,
    date: '2026-04-16',
  },
];

// ── News Events ───────────────────────────────────────────────────────────────
export const newsEvents: NewsEvent[] = [
  {
    id: '1',
    date: '2026-05-15',
    headline: 'Fed Holds Rates Steady, Signals Two Cuts Possible in 2026',
    source: 'Federal Reserve',
    impact: 'HIGH',
    direction: 'DOWN',
    summary:
      'The Federal Reserve held the federal funds rate unchanged at 4.25-4.50% but updated its dot plot to signal two potential rate cuts in 2026 if inflation continues to moderate. Chair Powell emphasized data dependence and noted that the labor market is "gradually cooling in a healthy way." Markets rallied on the news with 10-year Treasury yields dropping 12bps.',
    tags: ['Fed', 'Interest Rates', 'Monetary Policy'],
  },
  {
    id: '2',
    date: '2026-05-10',
    headline: 'April CPI Comes in Below Expectations at 2.4% YoY',
    source: 'Bureau of Labor Statistics',
    impact: 'HIGH',
    direction: 'DOWN',
    summary:
      'The Consumer Price Index for April rose 2.4% year-over-year, below the consensus forecast of 2.5% and down from 2.5% in March. Core CPI, which excludes food and energy, rose 2.6% YoY. The data reinforces the narrative that inflation is on a sustainable path toward the Fed\'s 2% target, pushing mortgage rates lower.',
    tags: ['CPI', 'Inflation', 'BLS'],
  },
  {
    id: '3',
    date: '2026-05-02',
    headline: 'April Jobs Report Shows Cooling Labor Market',
    source: 'Bureau of Labor Statistics',
    impact: 'HIGH',
    direction: 'DOWN',
    summary:
      'The US economy added 185,000 jobs in April, below expectations of 195,000 and down from a revised 208,000 in March. The unemployment rate ticked up to 4.1% from 3.9%. Average hourly earnings rose 3.8% YoY, cooling from previous months. The softer labor data supports the case for Fed rate cuts later in 2026.',
    tags: ['Jobs', 'Employment', 'Labor Market'],
  },
  {
    id: '4',
    date: '2026-04-30',
    headline: 'Q1 GDP Growth Revised to 2.1%, Below Initial 2.4% Estimate',
    source: 'Bureau of Economic Analysis',
    impact: 'MEDIUM',
    direction: 'DOWN',
    summary:
      'First-quarter GDP growth was revised down to 2.1% from an initial estimate of 2.4%, suggesting the economy is moderating from last year\'s pace. Consumer spending growth also slowed. The data adds to evidence of a softening economy, which typically bodes well for lower mortgage rates.',
    tags: ['GDP', 'Economic Growth', 'BEA'],
  },
  {
    id: '5',
    date: '2026-04-25',
    headline: 'Core PCE Inflation Holds at 2.35%, In Line with Forecasts',
    source: 'Bureau of Economic Analysis',
    impact: 'MEDIUM',
    direction: 'NEUTRAL',
    summary:
      'The Fed\'s preferred inflation measure — Core PCE — came in at 2.35% year-over-year for March, essentially in line with forecasts of 2.4%. The reading was modestly below February\'s 2.4%. While not dramatically below expectations, the print keeps the disinflationary trend intact and supports the case for eventual Fed cuts.',
    tags: ['PCE', 'Inflation', 'Federal Reserve'],
  },
  {
    id: '6',
    date: '2026-04-17',
    headline: 'Treasury Auctions Strong Demand, 10-Year Yield Dips to 4.28%',
    source: 'US Treasury',
    impact: 'MEDIUM',
    direction: 'DOWN',
    summary:
      'A $42 billion 10-year Treasury auction saw strong demand with a bid-to-cover ratio of 2.45, above the recent average of 2.31. The high yield of 4.28% came in below the when-issued yield, indicating robust investor appetite for US government debt. Strong bond demand typically translates to downward pressure on mortgage rates.',
    tags: ['Treasury', 'Bonds', 'Yields'],
  },
  {
    id: '7',
    date: '2026-04-10',
    headline: 'March CPI Surprise: Inflation Drops More Than Expected',
    source: 'Bureau of Labor Statistics',
    impact: 'HIGH',
    direction: 'DOWN',
    summary:
      'March CPI rose just 2.5% year-over-year, beating expectations of 2.7% and marking the lowest reading since early 2021. Shelter costs, which had been stubbornly high, finally showed meaningful deceleration. The surprise miss sent mortgage rates sharply lower, with the 30-year fixed dropping 18bps over two days.',
    tags: ['CPI', 'Inflation', 'Shelter Costs'],
  },
  {
    id: '8',
    date: '2026-03-28',
    headline: 'Fed Governor Waller: "Conditions Are Ripening for Rate Cuts"',
    source: 'Federal Reserve',
    impact: 'HIGH',
    direction: 'DOWN',
    summary:
      'Fed Governor Christopher Waller delivered a speech suggesting the FOMC could begin cutting rates as early as mid-2026 if inflation data continues to cooperate. His comments were seen as more dovish than expected and triggered a bond rally. Mortgage rates fell in response, with the 30-year touching a 14-month low briefly.',
    tags: ['Fed', 'Dovish', 'Rate Cuts'],
  },
  {
    id: '9',
    date: '2026-03-19',
    headline: 'Strong Retail Sales Data Briefly Pushes Rates Higher',
    source: 'Census Bureau',
    impact: 'MEDIUM',
    direction: 'UP',
    summary:
      'February retail sales surged 0.7% month-over-month, well above the 0.3% forecast. The strong consumer spending data sparked concerns that the economy remains too hot for the Fed to cut rates, briefly pushing the 10-year Treasury yield up 9bps and mortgage rates up 6bps. The move partially reversed the next day.',
    tags: ['Retail Sales', 'Consumer Spending', 'Economy'],
  },
  {
    id: '10',
    date: '2026-03-05',
    headline: 'ISM Manufacturing Contracts for Second Straight Month',
    source: 'Institute for Supply Management',
    impact: 'LOW',
    direction: 'DOWN',
    summary:
      'The ISM Manufacturing Index came in at 48.7 in February, below the 50 threshold indicating contraction for the second consecutive month. New orders and employment sub-indices also declined. Manufacturing weakness adds to the case for Fed easing and modest downward pressure on long-term rates.',
    tags: ['ISM', 'Manufacturing', 'PMI'],
  },
];

// ── Upcoming Events ───────────────────────────────────────────────────────────
export const upcomingEvents: UpcomingEvent[] = [
  {
    id: '1',
    date: '2026-05-22',
    title: 'April PCE Inflation',
    type: 'OTHER',
    expectedImpact: 'HIGH',
    description: 'Fed\'s preferred inflation gauge for April. Expected 2.3% YoY.',
  },
  {
    id: '2',
    date: '2026-06-05',
    title: 'May Jobs Report',
    type: 'JOBS_REPORT',
    expectedImpact: 'HIGH',
    description: 'Non-Farm Payrolls for May. Forecast: 175,000 jobs added.',
  },
  {
    id: '3',
    date: '2026-06-11',
    title: 'May CPI Release',
    type: 'CPI_RELEASE',
    expectedImpact: 'HIGH',
    description: 'Consumer Price Index for May. Forecast: 2.3% YoY.',
  },
  {
    id: '4',
    date: '2026-06-17',
    title: 'FOMC Rate Decision',
    type: 'FED_MEETING',
    expectedImpact: 'HIGH',
    description: 'Federal Open Market Committee meeting. Markets pricing 45% chance of a 25bps cut.',
  },
  {
    id: '5',
    date: '2026-06-25',
    title: 'Q1 GDP Final Estimate',
    type: 'GDP_RELEASE',
    expectedImpact: 'MEDIUM',
    description: 'Final Q1 2026 GDP growth estimate. Currently tracking at 2.1%.',
  },
  {
    id: '6',
    date: '2026-07-09',
    title: 'June Jobs Report',
    type: 'JOBS_REPORT',
    expectedImpact: 'HIGH',
    description: 'Non-Farm Payrolls for June.',
  },
  {
    id: '7',
    date: '2026-07-29',
    title: 'FOMC Rate Decision',
    type: 'FED_MEETING',
    expectedImpact: 'HIGH',
    description: 'Second FOMC meeting of Q3. Markets pricing 65% chance of a cut by this meeting.',
  },
];

// ── Alerts ────────────────────────────────────────────────────────────────────
export const defaultAlerts: Alert[] = [
  {
    id: '1',
    type: 'RATE_CHANGE',
    threshold: 0.125,
    direction: 'ABOVE',
    enabled: true,
    createdAt: '2026-05-01',
    lastTriggered: '2026-05-10',
    message: 'Rate dropped 0.13% — below your 0.125% threshold. Consider client outreach.',
  },
  {
    id: '2',
    type: 'SCORE_THRESHOLD',
    threshold: -40,
    direction: 'BELOW',
    enabled: true,
    createdAt: '2026-05-01',
    message: 'Trend score reached -40 or lower — strong downward signal.',
  },
  {
    id: '3',
    type: 'NEWS_EVENT',
    enabled: true,
    createdAt: '2026-05-01',
    lastTriggered: '2026-05-15',
    message: 'High-impact news: Fed signals two rate cuts — rates moved significantly.',
  },
];

// ── Current Market Summary ────────────────────────────────────────────────────
export const currentMarketData = {
  currentRate30yr: 6.62,
  currentRate15yr: 6.07,
  currentRate5arm: 5.87,
  currentRate7arm: 6.02,
  rateChange24h: -0.02,
  rateChangeWeek: -0.06,
  rateChangeMonth: -0.18,
  yield10yr: 4.28,
  yield2yr: 4.44,
  spread10_2: -0.16,
  mbsPrice: 99.52,
  mbsChange: 0.18,
  sp500: 5698,
  vix: 14.2,
  lastUpdated: '2026-05-16T09:45:00Z',
};
