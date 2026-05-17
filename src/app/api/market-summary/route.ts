import {
  fetchMortgageRates,
  fetchTreasuryYields,
  fetchInflationData,
  fetchEmploymentData,
  fetchFedFundsRate,
  fetchVIX,
} from '@/lib/fred';
import { fetchStockData } from '@/lib/alphavantage';
import { getDb } from '@/lib/mongodb';
import { calculateRateTrendFromReal } from '@/lib/scoring';
import { currentTrendScore } from '@/lib/scoring';
import { currentMarketData } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

const TTL_30MIN = 30 * 60 * 1000;

export async function GET() {
  try {
    const db = await getDb();
    const summaryCol = db.collection('market_summary');

    // Check cached summary
    const cached = await summaryCol.findOne({ key: 'latest' });
    if (cached && cached.cachedAt && Date.now() - cached.cachedAt.getTime() < TTL_30MIN) {
      return Response.json({ ...cached.data, dataSource: 'cached', cachedAt: cached.cachedAt }, {
        headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' },
      });
    }

    // Fetch all data in parallel (stocks fetched separately — sequential internally due to AV rate limits)
    const [mortgageRates, treasuryYields, inflationData, employment, fedFunds, vixData, stockData] =
      await Promise.all([
        fetchMortgageRates(),
        fetchTreasuryYields(),
        fetchInflationData(),
        fetchEmploymentData(),
        fetchFedFundsRate(),
        fetchVIX(),
        fetchStockData(),
      ]);

    const latestMortgage = mortgageRates[mortgageRates.length - 1];
    const prevWeekMortgage = mortgageRates[mortgageRates.length - 2];
    const monthAgoMortgage = mortgageRates[Math.max(0, mortgageRates.length - 5)]; // weekly data

    const currentRate30yr = latestMortgage?.rate30yr ?? 6.62;
    const rateChangeWeek = latestMortgage && prevWeekMortgage
      ? Math.round((latestMortgage.rate30yr - prevWeekMortgage.rate30yr) * 1000) / 1000
      : 0;
    const rateChangeMonth = latestMortgage && monthAgoMortgage
      ? Math.round((latestMortgage.rate30yr - monthAgoMortgage.rate30yr) * 1000) / 1000
      : 0;

    // Run scoring engine with all 8 live data sources
    const trend = calculateRateTrendFromReal(
      {
        treasuryYields,
        inflationData,
        unrate: employment.unrate,
        prevUnrate: employment.prevUnrate,
        payems: employment.payems,
        prevPayems: employment.prevPayems,
        fedFunds: fedFunds.current,
        prevFedFunds: fedFunds.previous,
        mortgageRates,
        vixData,
        stockData,
      },
      currentRate30yr,
    );

    const summary = {
      currentRate30yr,
      currentRate15yr: latestMortgage?.rate15yr ?? 5.95,
      rateChange24h: 0, // FRED data is weekly, no intraday data
      rateChangeWeek,
      rateChangeMonth,
      trend,
      lastUpdated: new Date().toISOString(),
      dataSource: 'live' as const,
    };

    // Cache the computed summary
    await summaryCol.updateOne(
      { key: 'latest' },
      { $set: { key: 'latest', data: summary, cachedAt: new Date() } },
      { upsert: true },
    );

    // Upsert daily snapshot
    const today = new Date().toISOString().split('T')[0];
    const snapshotsCol = db.collection('rate_snapshots');
    await snapshotsCol.updateOne(
      { date: today },
      {
        $set: {
          date: today,
          rate30yr: currentRate30yr,
          rate15yr: latestMortgage?.rate15yr ?? 5.95,
          yield10yr: treasuryYields[treasuryYields.length - 1]?.yield10yr ?? 4.3,
          compositeScore: trend.compositeScore,
          direction: trend.direction,
          confidence: trend.confidence,
          action: trend.action,
          createdAt: new Date(),
        },
      },
      { upsert: true },
    );

    return Response.json(summary, {
      headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600' },
    });
  } catch (err) {
    console.error('[/api/market-summary] Failed, falling back to mock:', err);

    // Fall back to mock data
    const fallback = {
      currentRate30yr: currentMarketData.currentRate30yr,
      currentRate15yr: currentMarketData.currentRate15yr,
      rateChange24h: currentMarketData.rateChange24h,
      rateChangeWeek: currentMarketData.rateChangeWeek,
      rateChangeMonth: currentMarketData.rateChangeMonth,
      trend: currentTrendScore,
      lastUpdated: currentMarketData.lastUpdated,
      dataSource: 'mock' as const,
    };

    return Response.json(fallback, { headers: { 'Cache-Control': 'no-store' } });
  }
}
