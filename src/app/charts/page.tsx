import Header from '@/components/layout/Header';
import TrendChart from '@/components/dashboard/TrendChart';
import TreasuryChart from '@/components/dashboard/TreasuryChart';
import MBSChart from '@/components/dashboard/MBSChart';
import InflationChart from '@/components/dashboard/InflationChart';
import StockMarketChart from '@/components/dashboard/StockMarketChart';

export default function ChartsPage() {
  return (
    <>
      <Header
        title="Rate Charts"
        subtitle="Full chart view — mortgage rates, Treasury yields, inflation, and markets"
      />
      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
          <TrendChart />
          <TreasuryChart />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
          <InflationChart />
          <StockMarketChart />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
          <MBSChart />
        </div>
      </div>
    </>
  );
}
