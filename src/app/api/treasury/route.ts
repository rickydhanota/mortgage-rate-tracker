import { fetchTreasuryYields } from '@/lib/fred';
import { treasuryData } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await fetchTreasuryYields();
    return Response.json({ data, dataSource: 'live' }, {
      headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200' },
    });
  } catch (err) {
    console.error('[/api/treasury] FRED fetch failed, using mock data:', err);
    return Response.json(
      { data: treasuryData.slice(-90), dataSource: 'mock' },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
