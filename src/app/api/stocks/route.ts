import { fetchStockData } from '@/lib/alphavantage';
import { stockMarketData } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await fetchStockData();
    return Response.json({ data, dataSource: 'live' }, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200' },
    });
  } catch (err) {
    console.error('[/api/stocks] Alpha Vantage fetch failed, using mock data:', err);
    return Response.json(
      { data: stockMarketData.slice(-90), dataSource: 'mock' },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
