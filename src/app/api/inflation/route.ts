import { fetchInflationData } from '@/lib/fred';
import { inflationData } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await fetchInflationData();
    return Response.json({ data, dataSource: 'live' }, {
      headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=172800' },
    });
  } catch (err) {
    console.error('[/api/inflation] FRED fetch failed, using mock data:', err);
    return Response.json(
      { data: inflationData, dataSource: 'mock' },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
