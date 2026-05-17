import {
  RateTrendScore,
  RateDirection,
  ConfidenceLevel,
  ActionSuggestion,
  ScoreComponent,
  TreasuryData,
  MBSData,
  InflationData,
  EconomicIndicator,
} from './types';

interface ScoringInputs {
  treasuryData: TreasuryData[];
  mbsData: MBSData[];
  inflationData: InflationData[];
  economicIndicators: EconomicIndicator[];
  fedStance: 'HAWKISH' | 'NEUTRAL' | 'DOVISH'; // from news/events
}

// Real-data scoring inputs — passed from the market-summary API route
export interface RealDataScoringInputs {
  treasuryYields: Array<{ date: string; yield10yr: number; yield2yr: number; yield30yr: number; spread: number }>;
  inflationData: Array<{ date: string; cpi: number; coreCpi: number; pce: number; cpiYoY: number; pceYoY: number }>;
  unrate: number;
  prevUnrate: number;
  payems: number;
  prevPayems: number;
  fedFunds: number;
  prevFedFunds: number;
  mortgageRates: Array<{ date: string; rate30yr: number; rate15yr: number }>;
  vixData: Array<{ date: string; vix: number }>;
  stockData: Array<{ date: string; sp500: number; sp500Change: number; dow: number; dowChange: number; nasdaq: number; nasdaqChange: number }>;
}

// Score each factor from -2 (strong downward pressure) to +2 (strong upward pressure)
// Weights must sum to 1.0

function scoreTreasury(data: TreasuryData[]): ScoreComponent {
  const recent = data.slice(-7);
  const older = data.slice(-30, -7);

  const avgRecentYield = recent.reduce((s, d) => s + d.yield10yr, 0) / recent.length;
  const avgOlderYield = older.length > 0
    ? older.reduce((s, d) => s + d.yield10yr, 0) / older.length
    : avgRecentYield;

  const change = avgRecentYield - avgOlderYield;

  // Rising yields → upward pressure on rates (positive score)
  let score: number;
  if (change > 0.15) score = 2;
  else if (change > 0.07) score = 1;
  else if (change < -0.15) score = -2;
  else if (change < -0.07) score = -1;
  else score = 0;

  const direction = change > 0 ? 'Rising' : change < 0 ? 'Falling' : 'Flat';

  return {
    factor: '10-Year Treasury Yield',
    signal: `${direction} (${change >= 0 ? '+' : ''}${(change * 100).toFixed(0)}bps over 3 weeks)`,
    score,
    weight: 0.30,
    explanation:
      change < 0
        ? `The 10-year Treasury yield has fallen ${Math.abs(change * 100).toFixed(0)}bps recently. Since mortgage rates closely track Treasury yields, this is downward pressure on rates.`
        : change > 0
        ? `The 10-year Treasury yield has risen ${(change * 100).toFixed(0)}bps recently. Higher Treasury yields pull mortgage rates upward.`
        : 'The 10-year Treasury yield has been relatively stable, providing little directional pressure on mortgage rates.',
  };
}

function scoreMBS(data: MBSData[]): ScoreComponent {
  const recent = data.slice(-7);
  const older = data.slice(-30, -7);

  const avgRecentPrice = recent.reduce((s, d) => s + d.price, 0) / recent.length;
  const avgOlderPrice = older.length > 0
    ? older.reduce((s, d) => s + d.price, 0) / older.length
    : avgRecentPrice;

  const change = avgRecentPrice - avgOlderPrice;

  // Rising MBS prices → downward pressure on rates (negative score)
  let score: number;
  if (change > 0.5) score = -2;
  else if (change > 0.2) score = -1;
  else if (change < -0.5) score = 2;
  else if (change < -0.2) score = 1;
  else score = 0;

  const direction = change > 0 ? 'Rising' : change < 0 ? 'Falling' : 'Flat';

  return {
    factor: 'MBS Prices',
    signal: `${direction} (+${change.toFixed(2)} pts over 3 weeks)`,
    score,
    weight: 0.25,
    explanation:
      change > 0
        ? `Mortgage-Backed Securities prices have risen ${change.toFixed(2)} points. Rising MBS prices mean investors are willing to accept lower yields, translating to lower mortgage rates.`
        : change < 0
        ? `MBS prices have declined ${Math.abs(change).toFixed(2)} points. Falling MBS prices push mortgage rates higher as investors demand more yield.`
        : 'MBS prices have been stable, contributing minimal directional pressure on mortgage rates.',
  };
}

function scoreInflation(data: InflationData[]): ScoreComponent {
  const latest = data[data.length - 1];
  const cpiYoY = latest?.cpiYoY ?? 2.5;
  const fedTarget = 2.0;

  const premium = cpiYoY - fedTarget;

  // Higher inflation → upward pressure on rates
  let score: number;
  if (premium > 1.5) score = 2;
  else if (premium > 0.75) score = 1;
  else if (premium < 0) score = -2;
  else if (premium < 0.25) score = -1;
  else score = 0;

  return {
    factor: 'Inflation (CPI)',
    signal: `CPI ${cpiYoY.toFixed(1)}% YoY (Fed target: 2.0%)`,
    score,
    weight: 0.20,
    explanation:
      cpiYoY < 2.5
        ? `Inflation at ${cpiYoY.toFixed(1)}% is trending toward the Fed's 2% target. Cooling inflation reduces the pressure on the Fed to keep rates elevated, which supports lower mortgage rates.`
        : cpiYoY >= 3.0
        ? `Inflation at ${cpiYoY.toFixed(1)}% remains meaningfully above the Fed's 2% target. Persistent inflation keeps upward pressure on rates.`
        : `Inflation at ${cpiYoY.toFixed(1)}% is above target but moderating. Mixed signal for rates.`,
  };
}

function scoreFedPolicy(fedStance: 'HAWKISH' | 'NEUTRAL' | 'DOVISH'): ScoreComponent {
  const scoreMap: Record<string, number> = {
    HAWKISH: 2,
    NEUTRAL: 0,
    DOVISH: -2,
  };

  const signalMap: Record<string, string> = {
    HAWKISH: 'Hawkish — rate hike bias',
    NEUTRAL: 'Data-dependent — no clear bias',
    DOVISH: 'Dovish — rate cut signals',
  };

  const score = scoreMap[fedStance];

  return {
    factor: 'Fed Policy Stance',
    signal: signalMap[fedStance],
    score,
    weight: 0.15,
    explanation:
      fedStance === 'DOVISH'
        ? 'The Federal Reserve is signaling a dovish stance, with officials suggesting rate cuts may be on the horizon. Dovish Fed policy is a strong downward force on mortgage rates.'
        : fedStance === 'HAWKISH'
        ? 'The Federal Reserve is maintaining a hawkish tone, prioritizing inflation control. This keeps upward pressure on mortgage rates.'
        : 'The Federal Reserve is in a data-dependent mode, not signaling clear direction. Neutral impact on rates.',
  };
}

function scoreEmployment(indicators: EconomicIndicator[]): ScoreComponent {
  const nfp = indicators.find(i => i.name === 'Non-Farm Payrolls');
  const unemployment = indicators.find(i => i.name === 'Unemployment Rate');

  let score = 0;
  let signal = 'Labor market data mixed';

  if (nfp) {
    const surprise = nfp.actual - nfp.forecast;
    const surprisePct = (surprise / nfp.forecast) * 100;

    // Strong jobs = upward pressure on rates; weak jobs = downward pressure
    if (nfp.actual < nfp.previous && nfp.actual < nfp.forecast) {
      score -= 1; // cooling labor market
    } else if (nfp.actual > nfp.forecast * 1.05) {
      score += 1; // hot labor market
    }

    signal = `NFP: ${(nfp.actual / 1000).toFixed(0)}K jobs (${surprisePct >= 0 ? '+' : ''}${surprisePct.toFixed(0)}% vs forecast)`;
  }

  if (unemployment && unemployment.actual > unemployment.previous) {
    score -= 0.5; // rising unemployment = downward pressure
  }

  const roundedScore = Math.round(score * 2) / 2;
  const clampedScore = Math.max(-2, Math.min(2, roundedScore));

  return {
    factor: 'Employment / Labor Market',
    signal,
    score: clampedScore,
    weight: 0.10,
    explanation:
      clampedScore < 0
        ? 'The labor market is showing signs of cooling. Slower job growth reduces inflationary wage pressure and increases the likelihood of Fed rate cuts, both downward forces on mortgage rates.'
        : clampedScore > 0
        ? 'A hot labor market is keeping wage pressure elevated and reducing the Fed\'s incentive to cut rates, which maintains upward pressure on mortgage rates.'
        : 'The labor market remains healthy but is not generating significant directional pressure on rates.',
  };
}

function calculateCompositeScore(components: ScoreComponent[]): number {
  let weightedSum = 0;
  for (const c of components) {
    weightedSum += c.score * c.weight;
  }
  // Scale from [-2, +2] range to [-100, +100]
  return Math.round(weightedSum * 50);
}

function deriveDirection(score: number): RateDirection {
  if (score <= -10) return 'DECREASING';
  if (score >= 10) return 'INCREASING';
  return 'STABLE';
}

function deriveConfidence(score: number, components: ScoreComponent[]): ConfidenceLevel {
  const absScore = Math.abs(score);
  const allSameDirection = components.every(c => Math.sign(c.score) === Math.sign(components[0].score) || c.score === 0);

  if (absScore >= 40 && allSameDirection) return 'HIGH';
  if (absScore >= 20) return 'MEDIUM';
  return 'LOW';
}

function deriveAction(score: number, confidence: ConfidenceLevel): ActionSuggestion {
  if (score <= -30 && confidence !== 'LOW') return 'FLOAT';
  if (score >= 30 && confidence !== 'LOW') return 'LOCK';
  if (score >= 10 && score < 30) return 'LOCK'; // lean toward locking even with moderate upward signal
  return 'MONITOR';
}

function generateExplanation(
  score: number,
  direction: RateDirection,
  components: ScoreComponent[],
): string {
  const topFactors = [...components]
    .sort((a, b) => Math.abs(b.score * b.weight) - Math.abs(a.score * a.weight))
    .slice(0, 2);

  if (direction === 'DECREASING') {
    return `Market indicators are aligned toward lower mortgage rates. The composite score of ${score} reflects ${topFactors.map(f => f.factor.toLowerCase()).join(' and ')} pointing downward. Borrowers may benefit from floating their rate in the near term.`;
  } else if (direction === 'INCREASING') {
    return `Multiple market signals are pointing toward higher mortgage rates. The composite score of +${score} is driven primarily by ${topFactors.map(f => f.factor.toLowerCase()).join(' and ')}. Rate locks are advisable for borrowers closing within 60 days.`;
  } else {
    return `The market is in a consolidation phase with mixed signals. The composite score of ${score} indicates no strong directional bias. Monitoring key upcoming economic releases will be critical for determining the next rate move.`;
  }
}

function generateBorrowerExplanation(
  direction: RateDirection,
  action: ActionSuggestion,
  currentRate: number,
): string {
  if (direction === 'DECREASING' && action === 'FLOAT') {
    return `Good news — market conditions suggest mortgage rates may continue to ease. Right now, the 30-year fixed rate is at ${currentRate.toFixed(2)}%. Based on current trends in inflation, Treasury yields, and Fed policy signals, there's a reasonable chance rates could drift slightly lower over the next 30-60 days. If you have flexibility in your closing timeline, floating your rate (waiting to lock) could potentially save you money on your monthly payment. However, markets can shift quickly — we'll monitor this closely for you and recommend locking if the picture changes.`;
  } else if (direction === 'INCREASING' && action === 'LOCK') {
    return `I want to give you a heads up: market conditions are signaling that mortgage rates may be heading higher. The 30-year fixed rate is currently at ${currentRate.toFixed(2)}%, and several factors — including rising Treasury yields and stronger-than-expected economic data — are putting upward pressure on rates. I strongly recommend locking in your rate now to protect yourself from potential increases before your closing date. Even a small rate increase can meaningfully impact your monthly payment.`;
  } else {
    return `The mortgage market is in a "wait and see" mode right now. The 30-year fixed rate is at ${currentRate.toFixed(2)}%, and while there are some positive signals (like cooling inflation), there are also factors that could push rates higher. I'm watching several upcoming economic reports and Fed communications closely. My recommendation is to stay in regular contact as we monitor the data. If you need to close within 30 days, locking now gives you certainty; if you have more time, we can watch and decide together.`;
  }
}

function generateTalkingPoints(
  direction: RateDirection,
  action: ActionSuggestion,
  components: ScoreComponent[],
  currentRate: number,
): string[] {
  const points: string[] = [];

  if (direction === 'DECREASING') {
    points.push(
      `Today's 30-year fixed rate is ${currentRate.toFixed(2)}% — down from ${(currentRate + 0.18).toFixed(2)}% just 30 days ago.`,
      'Inflation has been cooling steadily, with CPI now at 2.4% — the lowest in nearly 4 years.',
      'The Fed has signaled it may cut rates twice in 2026 if inflation data cooperates, which would put additional downward pressure on mortgage rates.',
      'Treasury yields have been declining, which directly pulls mortgage rates lower — the 10-year is now at 4.28%, down from 4.52% six weeks ago.',
      'Mortgage-Backed Securities (MBS) prices are rising, which is the bond market\'s way of betting on lower future rates.',
    );
    if (action === 'FLOAT') {
      points.push(
        'For clients with flexible timelines (60+ days to close), floating the rate is a reasonable strategy to potentially capture further improvements.',
        'We recommend checking in weekly — if rates tick up, we\'ll pivot to locking quickly.',
      );
    }
  } else if (direction === 'INCREASING') {
    points.push(
      `Today's 30-year fixed rate is ${currentRate.toFixed(2)}% and trending higher — locking now is advisable.`,
      'Recent economic data is stronger than expected, reducing the Fed\'s urgency to cut rates.',
      'Treasury yields are rising, which is the primary driver of mortgage rate increases.',
      'MBS prices are under pressure, which directly feeds into lenders widening their rate spreads.',
      'For clients closing within 60 days, every day of delay on locking carries rate risk.',
    );
    points.push(
      'A 0.25% rate increase on a $400,000 loan adds approximately $65/month to the payment — locking protects against this.',
      'Market volatility is elevated — locking provides certainty and peace of mind during the home purchase process.',
    );
  } else {
    points.push(
      `The 30-year fixed rate is at ${currentRate.toFixed(2)}% today — relatively stable over the past two weeks.`,
      'Inflation is cooling but hasn\'t reached the Fed\'s 2% target yet — rates are unlikely to move dramatically in either direction near-term.',
      'The next big market-moving events are the May jobs report and the Fed meeting in June — both could shift the direction.',
      'For clients closing within 30 days: consider locking for certainty.',
      'For clients with 60+ days: monitoring the data makes sense before committing.',
      'We\'re watching 10-year Treasury yields closely — a move above 4.5% would signal upward rate pressure.',
    );
  }

  return points;
}

export function calculateRateTrend(
  inputs: ScoringInputs,
  currentRate = 6.62,
): RateTrendScore {
  const components: ScoreComponent[] = [
    scoreTreasury(inputs.treasuryData),
    scoreMBS(inputs.mbsData),
    scoreInflation(inputs.inflationData),
    scoreFedPolicy(inputs.fedStance),
    scoreEmployment(inputs.economicIndicators),
  ];

  const compositeScore = calculateCompositeScore(components);
  const direction = deriveDirection(compositeScore);
  const confidence = deriveConfidence(compositeScore, components);
  const action = deriveAction(compositeScore, confidence);
  const explanation = generateExplanation(compositeScore, direction, components);
  const borrowerExplanation = generateBorrowerExplanation(direction, action, currentRate);
  const talkingPoints = generateTalkingPoints(direction, action, components, currentRate);

  return {
    compositeScore,
    direction,
    confidence,
    action,
    components,
    explanation,
    borrowerExplanation,
    talkingPoints,
    calculatedAt: new Date().toISOString(),
  };
}

// ── Real-data scoring ─────────────────────────────────────────────────────────

function scoreTreasuryReal(
  yields: RealDataScoringInputs['treasuryYields'],
): ScoreComponent {
  const recent = yields.slice(-7);
  const older = yields.slice(-30, -7);

  const avgRecent = recent.reduce((s, d) => s + d.yield10yr, 0) / (recent.length || 1);
  const avgOlder = older.length > 0
    ? older.reduce((s, d) => s + d.yield10yr, 0) / older.length
    : avgRecent;

  const change = avgRecent - avgOlder;

  let score: number;
  if (change > 0.15) score = 2;
  else if (change > 0.07) score = 1;
  else if (change < -0.15) score = -2;
  else if (change < -0.07) score = -1;
  else score = 0;

  const direction = change > 0 ? 'Rising' : change < 0 ? 'Falling' : 'Flat';

  return {
    factor: '10-Year Treasury Yield',
    signal: `${direction} (${change >= 0 ? '+' : ''}${(change * 100).toFixed(0)}bps over 3 weeks)`,
    score,
    weight: 0.30,
    explanation:
      change < 0
        ? `The 10-year Treasury yield has fallen ${Math.abs(change * 100).toFixed(0)}bps recently. Since mortgage rates closely track Treasury yields, this is downward pressure on rates.`
        : change > 0
        ? `The 10-year Treasury yield has risen ${(change * 100).toFixed(0)}bps recently. Higher Treasury yields pull mortgage rates upward.`
        : 'The 10-year Treasury yield has been relatively stable, providing little directional pressure on mortgage rates.',
  };
}

function scoreSpreadReal(
  mortgageRates: RealDataScoringInputs['mortgageRates'],
  yields: RealDataScoringInputs['treasuryYields'],
): ScoreComponent {
  // Compare recent mortgage-treasury spread vs 30 days ago
  const recentMr = mortgageRates[mortgageRates.length - 1];
  const olderMr = mortgageRates[Math.max(0, mortgageRates.length - 5)]; // ~4 weeks for weekly data
  const recentYield = yields[yields.length - 1];
  const olderYield = yields[Math.max(0, yields.length - 30)];

  const recentSpread = recentMr && recentYield ? recentMr.rate30yr - recentYield.yield10yr : 2.5;
  const olderSpread = olderMr && olderYield ? olderMr.rate30yr - olderYield.yield10yr : recentSpread;
  const spreadChange = recentSpread - olderSpread;

  let score: number;
  if (spreadChange > 0.2) score = 1;
  else if (spreadChange < -0.2) score = -1;
  else score = 0;

  return {
    factor: 'Mortgage-Treasury Spread',
    signal: `Spread: ${recentSpread.toFixed(2)}% (${spreadChange >= 0 ? '+' : ''}${(spreadChange * 100).toFixed(0)}bps change)`,
    score,
    weight: 0.15,
    explanation:
      spreadChange > 0
        ? `The spread between mortgage rates and Treasury yields is widening, indicating lenders are pricing in more risk. This is upward pressure on rates beyond Treasury movement.`
        : spreadChange < 0
        ? `The mortgage-Treasury spread is narrowing, which is a positive sign for borrowers — lenders are becoming more competitive.`
        : 'The mortgage-Treasury spread is stable, suggesting lender risk pricing is unchanged.',
  };
}

function scoreInflationReal(data: RealDataScoringInputs['inflationData']): ScoreComponent {
  const latest = data[data.length - 1];
  const cpiYoY = latest?.cpiYoY ?? 2.5;
  const fedTarget = 2.0;
  const premium = cpiYoY - fedTarget;

  let score: number;
  if (premium > 1.5) score = 2;
  else if (premium > 0.75) score = 1;
  else if (premium < 0) score = -2;
  else if (premium < 0.25) score = -1;
  else score = 0;

  return {
    factor: 'Inflation (CPI)',
    signal: `CPI ${cpiYoY.toFixed(1)}% YoY (Fed target: 2.0%)`,
    score,
    weight: 0.20,
    explanation:
      cpiYoY < 2.5
        ? `Inflation at ${cpiYoY.toFixed(1)}% is trending toward the Fed's 2% target. Cooling inflation reduces the pressure on the Fed to keep rates elevated.`
        : cpiYoY >= 3.0
        ? `Inflation at ${cpiYoY.toFixed(1)}% remains meaningfully above the Fed's 2% target. Persistent inflation keeps upward pressure on rates.`
        : `Inflation at ${cpiYoY.toFixed(1)}% is above target but moderating. Mixed signal for rates.`,
  };
}

function scoreFedFundsReal(fedFunds: number, prevFedFunds: number): ScoreComponent {
  const isHawkish = fedFunds >= 4.5;
  const isCutting = fedFunds < prevFedFunds;

  let score: number;
  let signal: string;
  if (isCutting) {
    score = -1;
    signal = `Fed cutting (${prevFedFunds.toFixed(2)}% → ${fedFunds.toFixed(2)}%)`;
  } else if (isHawkish) {
    score = 1;
    signal = `Restrictive at ${fedFunds.toFixed(2)}%`;
  } else {
    score = 0;
    signal = `Fed Funds at ${fedFunds.toFixed(2)}%`;
  }

  return {
    factor: 'Fed Funds Rate',
    signal,
    score,
    weight: 0.15,
    explanation: isCutting
      ? `The Fed is actively cutting rates (currently ${fedFunds.toFixed(2)}%), which is downward pressure on mortgage rates.`
      : isHawkish
      ? `The Fed Funds rate at ${fedFunds.toFixed(2)}% is in restrictive territory (above 4.5%), maintaining upward pressure on the cost of borrowing.`
      : `The Fed Funds rate at ${fedFunds.toFixed(2)}% is neutral. The Fed is holding steady, providing no strong directional signal.`,
  };
}

function scoreVixReal(vixData: RealDataScoringInputs['vixData']): ScoreComponent {
  const latest = vixData[vixData.length - 1];
  const vix = latest?.vix ?? 20;

  // VIX scale: <15 = very calm (risk-on, +1), 15-25 = normal (neutral, 0),
  //            25-30 = elevated (-1), >30 = fear spike (-2, flight to safety → rates down)
  let score: number;
  if (vix > 30) score = -2;
  else if (vix > 25) score = -1;
  else if (vix > 15) score = 0;  // normal range — no meaningful signal
  else score = 1;                 // very calm markets = strong risk-on

  const label = vix > 30 ? 'fear spike — flight to safety' : vix > 25 ? 'elevated — caution' : vix > 15 ? 'normal range' : 'very low — strong risk-on';

  return {
    factor: 'Market Volatility (VIX)',
    signal: `VIX at ${vix.toFixed(1)} (${label})`,
    score,
    weight: 0.10,
    explanation: vix > 25
      ? `VIX at ${vix.toFixed(1)} signals elevated market fear. When investors seek safety in Treasuries, yields fall and mortgage rates face downward pressure.`
      : vix < 15
      ? `VIX at ${vix.toFixed(1)} signals very calm, risk-on markets. Low volatility reduces demand for safe-haven bonds, keeping yields and mortgage rates elevated.`
      : `VIX at ${vix.toFixed(1)} is within its normal range — no meaningful directional signal for mortgage rates.`,
  };
}

function scoreStockMarket(
  stockData: RealDataScoringInputs['stockData'],
): ScoreComponent {
  if (stockData.length < 20) {
    return {
      factor: 'Stock Market (S&P 500)',
      signal: 'Insufficient data',
      score: 0,
      weight: 0.07,
      explanation: 'Not enough stock market data to score this factor.',
    };
  }

  // Compare S&P 500 (normalized) over last 30 trading days
  const recent = stockData[stockData.length - 1].sp500;
  const older = stockData[Math.max(0, stockData.length - 30)].sp500;
  const changePct = ((recent - older) / older) * 100;

  // Stock selloff → flight to bonds → rates fall (negative score = downward pressure)
  // Stock rally → risk-on → money leaves bonds → rates rise (positive score = upward pressure)
  let score: number;
  if (changePct <= -8) score = -2;
  else if (changePct <= -3) score = -1;
  else if (changePct >= 8) score = 2;
  else if (changePct >= 3) score = 1;
  else score = 0;

  const direction = changePct > 0 ? 'Rally' : changePct < 0 ? 'Selloff' : 'Flat';

  return {
    factor: 'Stock Market (S&P 500)',
    signal: `${direction} ${changePct >= 0 ? '+' : ''}${changePct.toFixed(1)}% over 30 days`,
    score,
    weight: 0.07,
    explanation:
      score < 0
        ? `The S&P 500 is down ${Math.abs(changePct).toFixed(1)}% over 30 days. Stock selloffs push investors into the safety of bonds, driving yields and mortgage rates lower.`
        : score > 0
        ? `The S&P 500 is up ${changePct.toFixed(1)}% over 30 days. Risk-on rallies pull money out of bonds, pushing yields and mortgage rates higher.`
        : 'The stock market is relatively flat, contributing no strong directional signal to mortgage rates.',
  };
}

function scoreNFP(payems: number, prevPayems: number): ScoreComponent {
  // payems is in thousands of jobs; month-over-month change
  const monthlyGain = payems - prevPayems; // in thousands
  // Typical healthy NFP is ~150K–200K; above 250K is hot; below 100K is weak
  let score: number;
  let signal: string;

  if (monthlyGain >= 250) {
    score = 2;
    signal = `+${monthlyGain.toFixed(0)}K jobs — very strong`;
  } else if (monthlyGain >= 175) {
    score = 1;
    signal = `+${monthlyGain.toFixed(0)}K jobs — above trend`;
  } else if (monthlyGain >= 100) {
    score = 0;
    signal = `+${monthlyGain.toFixed(0)}K jobs — in line with trend`;
  } else if (monthlyGain >= 0) {
    score = -1;
    signal = `+${monthlyGain.toFixed(0)}K jobs — below trend`;
  } else {
    score = -2;
    signal = `${monthlyGain.toFixed(0)}K jobs — job losses`;
  }

  return {
    factor: 'Non-Farm Payrolls (NFP)',
    signal,
    score,
    weight: 0.05,
    explanation:
      score >= 1
        ? `Job growth of ${monthlyGain.toFixed(0)}K is above trend. A hot labor market reduces the Fed's urgency to cut rates, keeping upward pressure on mortgage rates.`
        : score <= -1
        ? `Job growth of ${monthlyGain.toFixed(0)}K is below trend. Weakening employment increases the likelihood of Fed cuts, adding downward pressure on mortgage rates.`
        : `Job growth of ${monthlyGain.toFixed(0)}K is in line with expectations — neutral impact on rate direction.`,
  };
}

function scoreUnrateReal(unrate: number, prevUnrate: number): ScoreComponent {
  const change = unrate - prevUnrate;
  let score: number;
  if (unrate < 4.0 && change <= 0) score = 1; // very tight labor market
  else if (unrate > 5.0 || change > 0.3) score = -1; // loosening labor market
  else score = 0;

  return {
    factor: 'Unemployment Rate',
    signal: `${unrate.toFixed(1)}% (prev: ${prevUnrate.toFixed(1)}%)`,
    score,
    weight: 0.08,
    explanation: change < 0
      ? `Unemployment falling to ${unrate.toFixed(1)}% signals a tightening labor market. Strong employment reduces the Fed's urgency to cut rates, upward pressure on mortgage rates.`
      : change > 0
      ? `Unemployment rising to ${unrate.toFixed(1)}% signals labor market softening. This increases the likelihood of Fed rate cuts, downward pressure on mortgage rates.`
      : `Unemployment is stable at ${unrate.toFixed(1)}%. The labor market is holding steady with minimal directional impact on rates.`,
  };
}

export function calculateRateTrendFromReal(
  inputs: RealDataScoringInputs,
  currentRate = 6.62,
): RateTrendScore {
  // Weights: Treasury 0.28 + Spread 0.12 + CPI 0.18 + FedFunds 0.13 + VIX 0.09
  //          + Unemployment 0.08 + StockMarket 0.07 + NFP 0.05 = 1.00
  const components: ScoreComponent[] = [
    { ...scoreTreasuryReal(inputs.treasuryYields),                          weight: 0.28 },
    { ...scoreSpreadReal(inputs.mortgageRates, inputs.treasuryYields),      weight: 0.12 },
    { ...scoreInflationReal(inputs.inflationData),                           weight: 0.18 },
    { ...scoreFedFundsReal(inputs.fedFunds, inputs.prevFedFunds),            weight: 0.13 },
    { ...scoreVixReal(inputs.vixData),                                       weight: 0.09 },
    { ...scoreUnrateReal(inputs.unrate, inputs.prevUnrate),                  weight: 0.08 },
    { ...scoreStockMarket(inputs.stockData),                                 weight: 0.07 },
    { ...scoreNFP(inputs.payems, inputs.prevPayems),                         weight: 0.05 },
  ];

  const compositeScore = calculateCompositeScore(components);
  const direction = deriveDirection(compositeScore);
  const confidence = deriveConfidence(compositeScore, components);
  const action = deriveAction(compositeScore, confidence);
  const explanation = generateExplanation(compositeScore, direction, components);
  const borrowerExplanation = generateBorrowerExplanation(direction, action, currentRate);
  const talkingPoints = generateTalkingPoints(direction, action, components, currentRate);

  return {
    compositeScore,
    direction,
    confidence,
    action,
    components,
    explanation,
    borrowerExplanation,
    talkingPoints,
    calculatedAt: new Date().toISOString(),
  };
}

// Pre-computed score for use across the app
import { treasuryData, mbsData, inflationData, economicIndicators } from './mock-data';

export const currentTrendScore = calculateRateTrend({
  treasuryData,
  mbsData,
  inflationData,
  economicIndicators,
  fedStance: 'DOVISH',
});
