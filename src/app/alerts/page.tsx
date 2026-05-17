import Header from '@/components/layout/Header';
import AlertsPanel from '@/components/alerts/AlertsPanel';

export default function AlertsPage() {
  return (
    <>
      <Header
        title="Rate Alerts"
        subtitle="Get notified when market conditions cross your defined thresholds"
      />
      <div className="p-4 lg:p-6">
        <div className="max-w-4xl mx-auto">
          <AlertsPanel />
        </div>
      </div>
    </>
  );
}
