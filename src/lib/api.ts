/**
 * API layer — fetches from internal Next.js API routes that proxy FRED, Alpha Vantage,
 * and cache results in MongoDB. Falls back to mock data if any call fails.
 */

import {
  mortgageRates as mockMortgageRates,
  treasuryData as mockTreasuryData,
  mbsData as mockMBSData,
  inflationData as mockInflationData,
  stockMarketData as mockStockMarketData,
  economicIndicators as mockEconomicIndicators,
  newsEvents,
  upcomingEvents,
  defaultAlerts,
  currentMarketData,
} from './mock-data';
import { currentTrendScore } from './scoring';
import {
  MortgageRateSnapshot,
  TreasuryData,
  MBSData,
  InflationData,
  StockMarketData,
  EconomicIndicator,
  NewsEvent,
  UpcomingEvent,
  Alert,
  MarketSummary,
  RateTrendScore,
} from './types';

// Base URL for API calls — works in both server and client contexts
function getBase(): string {
  if (typeof window !== 'undefined') return ''; // client-side, relative URLs work
  // Server-side: need absolute URL
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'http://localhost:3000';
}

async function apiFetch<T>(path: string, fallback: T): Promise<T & { dataSource?: string }> {
  try {
    const res = await fetch(`${getBase()}${path}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json;
  } catch (err) {
    console.error(`[api.ts] Failed to fetch ${path}:`, err);
    return { ...(fallback as object), dataSource: 'mock' } as T & { dataSource?: string };
  }
}

export async function getMortgageRates(days = 90): Promise<MortgageRateSnapshot[]> {
  const result = await apiFetch<{ data: MortgageRateSnapshot[] }>(
    '/api/rates',
    { data: mockMortgageRates.slice(-days) },
  );
  // Real data from FRED doesn't have rate5arm/rate7arm — fill with mock-derived values
  const data: MortgageRateSnapshot[] = (result.data ?? mockMortgageRates.slice(-days)).map((d: MortgageRateSnapshot | { date: string; rate30yr: number; rate15yr: number }) => ({
    date: d.date,
    rate30yr: d.rate30yr,
    rate15yr: d.rate15yr,
    rate5arm: ('rate5arm' in d && d.rate5arm) ? d.rate5arm : Math.round((d.rate30yr - 0.75) * 1000) / 1000,
    rate7arm: ('rate7arm' in d && d.rate7arm) ? d.rate7arm : Math.round((d.rate30yr - 0.6) * 1000) / 1000,
    weekOverWeek: ('weekOverWeek' in d && d.weekOverWeek) ? d.weekOverWeek : 0,
  }));
  return data.slice(-days);
}

export async function getTreasuryData(days = 90): Promise<TreasuryData[]> {
  const result = await apiFetch<{ data: TreasuryData[] }>(
    '/api/treasury',
    { data: mockTreasuryData.slice(-days) },
  );
  return (result.data ?? mockTreasuryData.slice(-days)).slice(-days);
}

export async function getMBSData(days = 90): Promise<MBSData[]> {
  // No real MBS API available — return mock data
  return mockMBSData.slice(-days);
}

export async function getInflationData(): Promise<InflationData[]> {
  const result = await apiFetch<{ data: InflationData[] }>(
    '/api/inflation',
    { data: mockInflationData },
  );
  return result.data ?? mockInflationData;
}

export async function getStockMarketData(days = 90): Promise<StockMarketData[]> {
  const result = await apiFetch<{ data: StockMarketData[] }>(
    '/api/stocks',
    { data: mockStockMarketData.slice(-days) },
  );
  // Real stock data doesn't include VIX — blend in VIX from mock as placeholder
  const data = (result.data ?? mockStockMarketData.slice(-days)).map((d: StockMarketData | { date: string; sp500: number; sp500Change: number; dow: number; dowChange: number; nasdaq: number; nasdaqChange: number }) => ({
    ...d,
    vix: ('vix' in d && d.vix) ? d.vix : 18 + Math.sin(new Date(d.date).getTime() / 1e10) * 4,
  }));
  return data.slice(-days);
}

export async function getEconomicIndicators(): Promise<EconomicIndicator[]> {
  return mockEconomicIndicators;
}

export async function getNewsEvents(limit = 10): Promise<NewsEvent[]> {
  return newsEvents.slice(0, limit);
}

export async function getUpcomingEvents(): Promise<UpcomingEvent[]> {
  return upcomingEvents;
}

export async function getAlerts(): Promise<Alert[]> {
  return defaultAlerts;
}

export async function getMarketSummary(): Promise<MarketSummary & { dataSource?: string }> {
  const result = await apiFetch<MarketSummary & { dataSource?: string }>(
    '/api/market-summary',
    {
      currentRate30yr: currentMarketData.currentRate30yr,
      rateChange24h: currentMarketData.rateChange24h,
      rateChangeWeek: currentMarketData.rateChangeWeek,
      rateChangeMonth: currentMarketData.rateChangeMonth,
      trend: currentTrendScore,
      lastUpdated: currentMarketData.lastUpdated,
      dataSource: 'mock',
    },
  );
  return result;
}

export async function getRateTrendScore(): Promise<RateTrendScore> {
  const summary = await getMarketSummary();
  return summary.trend ?? currentTrendScore;
}

export async function getCurrentRates() {
  const summary = await getMarketSummary();
  return {
    rate30yr: summary.currentRate30yr ?? currentMarketData.currentRate30yr,
    rate15yr: (summary as { currentRate15yr?: number }).currentRate15yr ?? currentMarketData.currentRate15yr,
    rate5arm: currentMarketData.currentRate5arm,
    rate7arm: currentMarketData.currentRate7arm,
    change24h: summary.rateChange24h ?? 0,
    changeWeek: summary.rateChangeWeek ?? 0,
    changeMonth: summary.rateChangeMonth ?? 0,
  };
}
