import { getDb } from './mongodb';

const AV_BASE = 'https://www.alphavantage.co/query';
const API_KEY = process.env.ALPHA_VANTAGE_API_KEY!;
const TTL_1H = 60 * 60 * 1000;

export interface StockPoint {
  date: string;
  sp500: number;
  sp500Change: number;
  dow: number;
  dowChange: number;
  nasdaq: number;
  nasdaqChange: number;
}

async function fetchSymbol(symbol: string): Promise<Map<string, number>> {
  const db = await getDb();
  const col = db.collection('av_cache');

  const cached = await col.findOne({ key: symbol });
  if (cached && cached.cachedAt && Date.now() - cached.cachedAt.getTime() < TTL_1H) {
    return new Map(Object.entries(cached.data as Record<string, number>));
  }

  const url = new URL(AV_BASE);
  url.searchParams.set('function', 'TIME_SERIES_DAILY');
  url.searchParams.set('symbol', symbol);
  url.searchParams.set('outputsize', 'compact');
  url.searchParams.set('apikey', API_KEY);

  const res = await fetch(url.toString(), { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Alpha Vantage fetch failed for ${symbol}: ${res.status}`);
  const json = await res.json();

  const timeSeries = json['Time Series (Daily)'] as Record<string, Record<string, string>> | undefined;
  if (!timeSeries) {
    // Rate limited or error — return cached if available even if stale
    if (cached?.data) {
      return new Map(Object.entries(cached.data as Record<string, number>));
    }
    throw new Error(`Alpha Vantage: no time series data for ${symbol}. Response: ${JSON.stringify(json).slice(0, 200)}`);
  }

  const priceMap: Record<string, number> = {};
  for (const [date, vals] of Object.entries(timeSeries)) {
    priceMap[date] = parseFloat(vals['4. close']);
  }

  await col.updateOne(
    { key: symbol },
    { $set: { key: symbol, data: priceMap, cachedAt: new Date() } },
    { upsert: true },
  );

  return new Map(Object.entries(priceMap));
}

export async function fetchStockData(): Promise<StockPoint[]> {
  // Fetch sequentially to respect Alpha Vantage's 5 req/min free-tier limit.
  // Each fetchSymbol checks MongoDB cache first — only hits the API when cache is cold.
  const spy = await fetchSymbol('SPY');
  const dia = await fetchSymbol('DIA');
  const qqq = await fetchSymbol('QQQ');

  // Get common dates from all three, sorted ascending
  const allDates = [...spy.keys()]
    .filter(d => dia.has(d) && qqq.has(d))
    .sort();

  const recent = allDates.slice(-90);
  if (recent.length === 0) return [];

  // Normalize to 100 at start of period
  const baseDate = recent[0];
  const baseSpy = spy.get(baseDate)!;
  const baseDia = dia.get(baseDate)!;
  const baseQqq = qqq.get(baseDate)!;

  const result: StockPoint[] = [];
  for (let i = 0; i < recent.length; i++) {
    const date = recent[i];
    const spyVal = (spy.get(date)! / baseSpy) * 100;
    const diaVal = (dia.get(date)! / baseDia) * 100;
    const qqqVal = (qqq.get(date)! / baseQqq) * 100;

    const prevDate = i > 0 ? recent[i - 1] : date;
    const prevSpy = (spy.get(prevDate)! / baseSpy) * 100;
    const prevDia = (dia.get(prevDate)! / baseDia) * 100;
    const prevQqq = (qqq.get(prevDate)! / baseQqq) * 100;

    result.push({
      date,
      sp500: Math.round(spyVal * 100) / 100,
      sp500Change: Math.round((spyVal - prevSpy) * 100) / 100,
      dow: Math.round(diaVal * 100) / 100,
      dowChange: Math.round((diaVal - prevDia) * 100) / 100,
      nasdaq: Math.round(qqqVal * 100) / 100,
      nasdaqChange: Math.round((qqqVal - prevQqq) * 100) / 100,
    });
  }

  return result;
}
