import { getDb } from './mongodb';

const FRED_BASE = 'https://api.stlouisfed.org/fred/series/observations';
const API_KEY = process.env.FRED_API_KEY!;

// TTL in milliseconds
const TTL_1H = 60 * 60 * 1000;
const TTL_24H = 24 * 60 * 60 * 1000;

function daysAgoISO(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

interface FredObservation {
  date: string;
  value: string;
}

async function fetchFredSeries(
  seriesId: string,
  limit: number,
  lookbackDays: number,
  ttl: number,
): Promise<FredObservation[]> {
  const db = await getDb();
  const col = db.collection('fred_cache');

  const cached = await col.findOne({ key: seriesId });
  if (cached && cached.cachedAt && Date.now() - cached.cachedAt.getTime() < ttl) {
    return cached.data as FredObservation[];
  }

  const url = new URL(FRED_BASE);
  url.searchParams.set('series_id', seriesId);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('file_type', 'json');
  url.searchParams.set('sort_order', 'desc');
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('observation_start', daysAgoISO(lookbackDays));

  const res = await fetch(url.toString(), { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`FRED fetch failed for ${seriesId}: ${res.status}`);
  const json = await res.json();
  const observations: FredObservation[] = json.observations ?? [];

  // Filter out missing values (".")
  const clean = observations.filter(o => o.value !== '.' && o.value !== '');

  await col.updateOne(
    { key: seriesId },
    { $set: { key: seriesId, data: clean, cachedAt: new Date() } },
    { upsert: true },
  );

  return clean;
}

// Returns observations sorted ascending (oldest first)
async function getSeries(
  seriesId: string,
  limit: number,
  lookbackDays: number,
  ttl: number,
): Promise<FredObservation[]> {
  const data = await fetchFredSeries(seriesId, limit, lookbackDays, ttl);
  return [...data].sort((a, b) => a.date.localeCompare(b.date));
}

// ── Mortgage Rates ────────────────────────────────────────────────────────────
export interface MortgageRatePoint {
  date: string;
  rate30yr: number;
  rate15yr: number;
}

export async function fetchMortgageRates(): Promise<MortgageRatePoint[]> {
  const [r30, r15] = await Promise.all([
    getSeries('MORTGAGE30US', 52, 400, TTL_24H),
    getSeries('MORTGAGE15US', 52, 400, TTL_24H),
  ]);

  // Merge by date
  const map = new Map<string, Partial<MortgageRatePoint>>();
  for (const o of r30) {
    map.set(o.date, { date: o.date, rate30yr: parseFloat(o.value) });
  }
  for (const o of r15) {
    const existing = map.get(o.date) ?? { date: o.date };
    existing.rate15yr = parseFloat(o.value);
    map.set(o.date, existing);
  }

  return Array.from(map.values())
    .filter(d => d.rate30yr !== undefined && d.rate15yr !== undefined)
    .sort((a, b) => a.date!.localeCompare(b.date!))
    .slice(-90) as MortgageRatePoint[];
}

// ── Treasury Yields ───────────────────────────────────────────────────────────
export interface TreasuryYieldPoint {
  date: string;
  yield10yr: number;
  yield2yr: number;
  yield30yr: number;
  spread: number;
}

export async function fetchTreasuryYields(): Promise<TreasuryYieldPoint[]> {
  const [t10, t2, t30] = await Promise.all([
    getSeries('DGS10', 90, 180, TTL_1H),
    getSeries('DGS2', 90, 180, TTL_1H),
    getSeries('DGS30', 90, 180, TTL_1H),
  ]);

  const map = new Map<string, Partial<TreasuryYieldPoint>>();
  for (const o of t10) {
    map.set(o.date, { date: o.date, yield10yr: parseFloat(o.value) });
  }
  for (const o of t2) {
    const existing = map.get(o.date) ?? { date: o.date };
    existing.yield2yr = parseFloat(o.value);
    map.set(o.date, existing);
  }
  for (const o of t30) {
    const existing = map.get(o.date) ?? { date: o.date };
    existing.yield30yr = parseFloat(o.value);
    map.set(o.date, existing);
  }

  return Array.from(map.values())
    .filter(d => d.yield10yr !== undefined && d.yield2yr !== undefined && d.yield30yr !== undefined)
    .map(d => ({
      ...d,
      spread: Math.round((d.yield10yr! - d.yield2yr!) * 100) / 100,
    }))
    .sort((a, b) => a.date!.localeCompare(b.date!))
    .slice(-90) as TreasuryYieldPoint[];
}

// ── Inflation Data ────────────────────────────────────────────────────────────
export interface InflationPoint {
  date: string;
  cpi: number;
  coreCpi: number;
  pce: number;
  cpiYoY: number;
  pceYoY: number;
}

export async function fetchInflationData(): Promise<InflationPoint[]> {
  const [cpi, coreCpi, pce] = await Promise.all([
    getSeries('CPIAUCSL', 36, 1100, TTL_24H),
    getSeries('CPILFESL', 36, 1100, TTL_24H),
    getSeries('PCEPI', 36, 1100, TTL_24H),
  ]);

  // Build a map with 12 months of history for YoY
  const cpiMap = new Map(cpi.map(o => [o.date, parseFloat(o.value)]));
  const coreMap = new Map(coreCpi.map(o => [o.date, parseFloat(o.value)]));
  const pceMap = new Map(pce.map(o => [o.date, parseFloat(o.value)]));

  // Use CPI dates as the canonical timeline — CPI releases before PCE each month
  // so PCE may be missing the latest month. Forward-fill PCE and CoreCPI from the
  // last available value rather than dropping the entire CPI data point.
  const allDates = [...cpiMap.keys()].sort();
  const recent = allDates.slice(-36);

  let lastCoreCpi: number | undefined;
  let lastPce: number | undefined;
  let lastPceDate: string | undefined;

  const result: InflationPoint[] = [];
  for (const date of recent) {
    const cpiVal = cpiMap.get(date);
    if (cpiVal === undefined) continue;

    // Forward-fill Core CPI and PCE when unavailable for this month
    const coreVal = coreMap.get(date) ?? lastCoreCpi;
    const pceVal = pceMap.get(date) ?? lastPce;
    if (coreVal !== undefined) lastCoreCpi = coreVal;
    if (pceMap.get(date) !== undefined) { lastPce = pceMap.get(date); lastPceDate = date; }
    if (coreVal === undefined || pceVal === undefined) continue;

    // Find date 12 months ago for YoY
    const d = new Date(date + 'T12:00:00Z');
    d.setFullYear(d.getFullYear() - 1);
    const yearAgoDate = d.toISOString().split('T')[0].slice(0, 7) + '-01';
    const yearAgoCpi = cpiMap.get(yearAgoDate) ?? cpiVal;
    const yearAgoPce = pceMap.get(yearAgoDate) ?? (lastPceDate ? pceMap.get(lastPceDate) ?? pceVal : pceVal);

    const cpiYoY = Math.round(((cpiVal - yearAgoCpi) / yearAgoCpi) * 10000) / 100;
    const pceYoY = Math.round(((pceVal - yearAgoPce) / yearAgoPce) * 10000) / 100;

    result.push({ date, cpi: cpiVal, coreCpi: coreVal, pce: pceVal, cpiYoY, pceYoY });
  }

  return result.slice(-24);
}

// ── Employment Data ───────────────────────────────────────────────────────────
export interface EmploymentData {
  unrate: number;
  prevUnrate: number;
  payems: number;
  prevPayems: number;
}

export async function fetchEmploymentData(): Promise<EmploymentData> {
  const [unrate, payems] = await Promise.all([
    getSeries('UNRATE', 3, 120, TTL_24H),
    getSeries('PAYEMS', 3, 120, TTL_24H),
  ]);

  const latestUnrate = unrate[unrate.length - 1];
  const prevUnrate = unrate[unrate.length - 2];
  const latestPayems = payems[payems.length - 1];
  const prevPayems = payems[payems.length - 2];

  return {
    unrate: parseFloat(latestUnrate?.value ?? '4.2'),
    prevUnrate: parseFloat(prevUnrate?.value ?? '4.2'),
    payems: parseFloat(latestPayems?.value ?? '158000'),
    prevPayems: parseFloat(prevPayems?.value ?? '158000'),
  };
}

// ── Fed Funds Rate ────────────────────────────────────────────────────────────
export interface FedFundsData {
  current: number;
  previous: number;
}

export async function fetchFedFundsRate(): Promise<FedFundsData> {
  const data = await getSeries('FEDFUNDS', 3, 120, TTL_24H);
  const latest = data[data.length - 1];
  const prev = data[data.length - 2];
  return {
    current: parseFloat(latest?.value ?? '4.33'),
    previous: parseFloat(prev?.value ?? '4.33'),
  };
}

// ── VIX ───────────────────────────────────────────────────────────────────────
export interface VixPoint {
  date: string;
  vix: number;
}

export async function fetchVIX(): Promise<VixPoint[]> {
  const data = await getSeries('VIXCLS', 90, 180, TTL_1H);
  return data.slice(-90).map(o => ({ date: o.date, vix: parseFloat(o.value) }));
}
