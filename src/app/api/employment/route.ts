import { fetchEmploymentData, fetchFedFundsRate } from '@/lib/fred';
import { economicIndicators } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [employment, fedFunds] = await Promise.all([
      fetchEmploymentData(),
      fetchFedFundsRate(),
    ]);
    return Response.json({
      data: { employment, fedFunds },
      dataSource: 'live',
    }, {
      headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=172800' },
    });
  } catch (err) {
    console.error('[/api/employment] FRED fetch failed, using mock data:', err);
    return Response.json(
      { data: { economicIndicators }, dataSource: 'mock' },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
