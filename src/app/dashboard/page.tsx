import Header from '@/components/layout/Header';
import RateDirectionCard from '@/components/dashboard/RateDirectionCard';
import ScoreCard from '@/components/dashboard/ScoreCard';
import TrendChart from '@/components/dashboard/TrendChart';
import TreasuryChart from '@/components/dashboard/TreasuryChart';
import MBSChart from '@/components/dashboard/MBSChart';
import InflationChart from '@/components/dashboard/InflationChart';
import StockMarketChart from '@/components/dashboard/StockMarketChart';
import NewsImpactPanel from '@/components/dashboard/NewsImpactPanel';
import LockFloatIndicator from '@/components/dashboard/LockFloatIndicator';
import TalkingPointsPanel from '@/components/dashboard/TalkingPointsPanel';
import MarketEventTimeline from '@/components/dashboard/MarketEventTimeline';
import ConfidenceGauge from '@/components/dashboard/ConfidenceGauge';
import BorrowerExplanation from '@/components/dashboard/BorrowerExplanation';
import HowToReadGuide from '@/components/dashboard/HowToReadGuide';

export default function DashboardPage() {
  return (
    <>
      <Header
        title="Market Dashboard"
        subtitle="Real-time mortgage rate intelligence for loan officers"
      />
      <div className="p-4 lg:p-6 space-y-4 lg:space-y-6">
        {/* Row 1: Hero + Score */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          <RateDirectionCard />
          <ScoreCard />
        </div>

        {/* Row 2: Lock/Float + Confidence + Events */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          <LockFloatIndicator />
          <ConfidenceGauge />
          <MarketEventTimeline />
        </div>

        {/* Row 3: Trend Chart (full width) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          <TrendChart />
          <TreasuryChart />
        </div>

        {/* Row 4: MBS + Inflation + Stock */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          <MBSChart />
          <InflationChart />
          <StockMarketChart />
        </div>

        {/* Row 5: Borrower Explanation (full width) */}
        <BorrowerExplanation />

        {/* Row 6: Talking Points + News */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          <TalkingPointsPanel />
          <NewsImpactPanel />
        </div>

        {/* Row 7: How to Read Guide */}
        <HowToReadGuide />
      </div>
    </>
  );
}
