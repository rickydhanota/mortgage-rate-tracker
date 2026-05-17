import Header from '@/components/layout/Header';
import ScenarioForm from '@/components/scenarios/ScenarioForm';

export default function ScenariosPage() {
  return (
    <>
      <Header
        title="Borrower Scenarios"
        subtitle="Generate personalized rate analysis and talking points for each client"
      />
      <div className="p-4 lg:p-6">
        <div className="max-w-5xl mx-auto">
          <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
            <p className="text-sm text-blue-300">
              <strong className="text-blue-200">How to use:</strong> Enter your client&apos;s loan details below to get a personalized
              lock/float recommendation, projected payment estimates, and client-ready explanation language — all based on
              current market conditions and the composite rate trend score.
            </p>
          </div>
          <ScenarioForm />
        </div>
      </div>
    </>
  );
}
