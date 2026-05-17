'use client';

import { useState } from 'react';
import { Calculator, Download, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BorrowerScenario, ScenarioAnalysis } from '@/lib/types';
import { currentTrendScore } from '@/lib/scoring';
import { currentMarketData } from '@/lib/mock-data';
import { calculateMonthlyPayment, formatCurrency, formatRate, cn } from '@/lib/utils';

const RATE_MAP: Record<BorrowerScenario['loanType'], number> = {
  '30yr_fixed': currentMarketData.currentRate30yr,
  '15yr_fixed': currentMarketData.currentRate15yr,
  '5_1_arm': currentMarketData.currentRate5arm,
  '7_1_arm': currentMarketData.currentRate7arm,
};

const TERM_MAP: Record<BorrowerScenario['loanType'], number> = {
  '30yr_fixed': 30,
  '15yr_fixed': 15,
  '5_1_arm': 30,
  '7_1_arm': 30,
};

function analyzeScenario(scenario: BorrowerScenario): ScenarioAnalysis {
  const score = currentTrendScore;
  const currentRate = RATE_MAP[scenario.loanType];
  const term = TERM_MAP[scenario.loanType];

  // Project rate based on direction and timeline
  const timelineMonths: Record<BorrowerScenario['timeline'], number> = {
    immediate: 0,
    '30_days': 1,
    '60_days': 2,
    '90_days': 3,
    exploring: 6,
  };

  const months = timelineMonths[scenario.timeline];
  const rateChangePerMonth = score.compositeScore < 0 ? -0.04 : score.compositeScore > 0 ? 0.04 : 0.01;
  const projectedRate = Math.max(3.0, Math.min(10.0, currentRate + rateChangePerMonth * months));

  const ltv = (scenario.loanAmount / scenario.propertyValue) * 100;
  const creditAdjustment = scenario.creditScore >= 760 ? -0.1 : scenario.creditScore >= 720 ? 0 : scenario.creditScore >= 680 ? 0.15 : 0.4;
  const ltvAdjustment = ltv > 95 ? 0.5 : ltv > 90 ? 0.25 : ltv > 80 ? 0.15 : 0;

  const adjustedCurrentRate = currentRate + creditAdjustment + ltvAdjustment;
  const adjustedProjectedRate = projectedRate + creditAdjustment + ltvAdjustment;

  const monthlyPaymentNow = calculateMonthlyPayment(scenario.loanAmount, adjustedCurrentRate, term);
  const monthlyPaymentProjected = calculateMonthlyPayment(scenario.loanAmount, adjustedProjectedRate, term);
  const monthlySavingsIfFloat = monthlyPaymentNow - monthlyPaymentProjected;

  let recommendation = score.action;
  if (scenario.timeline === 'immediate') recommendation = 'LOCK';
  if (scenario.timeline === '30_days' && score.direction === 'INCREASING') recommendation = 'LOCK';

  const riskLevel =
    scenario.timeline === 'immediate' || scenario.timeline === '30_days'
      ? 'LOW'
      : score.confidence === 'HIGH' && score.direction === 'DECREASING'
      ? 'LOW'
      : score.confidence === 'LOW'
      ? 'HIGH'
      : 'MEDIUM';

  const loanTypeLabel: Record<BorrowerScenario['loanType'], string> = {
    '30yr_fixed': '30-year fixed',
    '15yr_fixed': '15-year fixed',
    '5_1_arm': '5/1 ARM',
    '7_1_arm': '7/1 ARM',
  };

  const explanation =
    recommendation === 'LOCK'
      ? `Based on your ${loanTypeLabel[scenario.loanType]} at ${formatRate(adjustedCurrentRate)}, I recommend locking your rate now. Your estimated monthly payment would be ${formatCurrency(monthlyPaymentNow)}. ${scenario.timeline === 'immediate' ? 'With an immediate timeline, locking is always the right call.' : 'Current market signals suggest rates may move higher — locking protects your budget.'}`
      : recommendation === 'FLOAT'
      ? `With your ${loanTypeLabel[scenario.loanType]} at ${formatRate(adjustedCurrentRate)}, market conditions suggest rates may ease over your ${months}-month timeline. If rates fall to the projected ${formatRate(adjustedProjectedRate)}, your monthly payment could drop by ${formatCurrency(Math.abs(monthlySavingsIfFloat))} — saving ${formatCurrency(Math.abs(monthlySavingsIfFloat) * 360)} over the life of the loan. This requires monitoring and a clear lock trigger if rates reverse.`
      : `Market direction is unclear. Your current estimated rate of ${formatRate(adjustedCurrentRate)} gives a monthly payment of ${formatCurrency(monthlyPaymentNow)}. I recommend checking in regularly and setting a lock trigger if rates move up more than 0.125%.`;

  return {
    scenario,
    currentRate: adjustedCurrentRate,
    projectedRate: adjustedProjectedRate,
    monthlyPaymentNow,
    monthlyPaymentProjected,
    monthlySavingsIfFloat,
    recommendation,
    explanation,
    riskLevel,
  };
}

export default function ScenarioForm() {
  const [form, setForm] = useState<BorrowerScenario>({
    loanAmount: 400000,
    propertyValue: 500000,
    creditScore: 740,
    loanType: '30yr_fixed',
    purpose: 'purchase',
    timeline: '60_days',
  });
  const [result, setResult] = useState<ScenarioAnalysis | null>(null);

  const handleAnalyze = () => {
    setResult(analyzeScenario(form));
  };

  const handleReset = () => {
    setResult(null);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Borrower Details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Loan Amount */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Loan Amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
              <input
                type="number"
                value={form.loanAmount}
                onChange={(e) => setForm(f => ({ ...f, loanAmount: Number(e.target.value) }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-md py-2 pl-7 pr-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Property Value */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Property Value
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
              <input
                type="number"
                value={form.propertyValue}
                onChange={(e) => setForm(f => ({ ...f, propertyValue: Number(e.target.value) }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-md py-2 pl-7 pr-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Credit Score */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Credit Score
            </label>
            <input
              type="number"
              value={form.creditScore}
              onChange={(e) => setForm(f => ({ ...f, creditScore: Number(e.target.value) }))}
              min={580}
              max={850}
              className="w-full bg-slate-800 border border-slate-700 rounded-md py-2 px-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Loan Type */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Loan Type
            </label>
            <Select
              value={form.loanType}
              onValueChange={(v) => setForm(f => ({ ...f, loanType: v as BorrowerScenario['loanType'] }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30yr_fixed">30-Year Fixed</SelectItem>
                <SelectItem value="15yr_fixed">15-Year Fixed</SelectItem>
                <SelectItem value="5_1_arm">5/1 ARM</SelectItem>
                <SelectItem value="7_1_arm">7/1 ARM</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Purpose */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Loan Purpose
            </label>
            <Select
              value={form.purpose}
              onValueChange={(v) => setForm(f => ({ ...f, purpose: v as BorrowerScenario['purpose'] }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="purchase">Purchase</SelectItem>
                <SelectItem value="refinance">Rate/Term Refinance</SelectItem>
                <SelectItem value="cash_out_refi">Cash-Out Refinance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Timeline */}
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Closing Timeline
            </label>
            <Select
              value={form.timeline}
              onValueChange={(v) => setForm(f => ({ ...f, timeline: v as BorrowerScenario['timeline'] }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="immediate">Immediate (0-15 days)</SelectItem>
                <SelectItem value="30_days">30 Days</SelectItem>
                <SelectItem value="60_days">60 Days</SelectItem>
                <SelectItem value="90_days">90 Days</SelectItem>
                <SelectItem value="exploring">Just Exploring</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <div className="flex items-center gap-3 px-5 pb-5">
          <Button onClick={handleAnalyze} className="gap-2">
            <Calculator className="w-4 h-4" />
            Generate Analysis
          </Button>
          {result && (
            <Button variant="outline" onClick={handleReset} className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Reset
            </Button>
          )}
        </div>
      </Card>

      {/* Results */}
      {result && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Scenario Analysis</CardTitle>
              <Button variant="outline" size="sm" className="gap-2 text-xs">
                <Download className="w-3.5 h-3.5" />
                Export PDF
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Recommendation banner */}
            <div className={cn(
              'rounded-xl p-5 border',
              result.recommendation === 'LOCK' ? 'bg-blue-600/20 border-blue-500/30' :
              result.recommendation === 'FLOAT' ? 'bg-emerald-600/20 border-emerald-500/30' :
              'bg-amber-600/20 border-amber-500/30'
            )}>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Recommendation
              </div>
              <div className={cn(
                'text-2xl font-black mb-3',
                result.recommendation === 'LOCK' ? 'text-blue-400' :
                result.recommendation === 'FLOAT' ? 'text-emerald-400' :
                'text-amber-400'
              )}>
                {result.recommendation === 'LOCK' ? 'LOCK YOUR RATE' : result.recommendation === 'FLOAT' ? 'FLOAT YOUR RATE' : 'MONITOR CLOSELY'}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{result.explanation}</p>
            </div>

            {/* Numbers grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800">
                <div className="text-xs text-slate-500 mb-1">Your Rate</div>
                <div className="text-xl font-bold text-white">{formatRate(result.currentRate)}</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800">
                <div className="text-xs text-slate-500 mb-1">Projected Rate</div>
                <div className={cn('text-xl font-bold', result.projectedRate < result.currentRate ? 'text-emerald-400' : 'text-red-400')}>
                  {formatRate(result.projectedRate)}
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800">
                <div className="text-xs text-slate-500 mb-1">Monthly Payment Now</div>
                <div className="text-xl font-bold text-white">{formatCurrency(result.monthlyPaymentNow)}</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800">
                <div className="text-xs text-slate-500 mb-1">
                  {result.monthlySavingsIfFloat > 0 ? 'Potential Monthly Savings' : 'If You Wait & Rates Rise'}
                </div>
                <div className={cn('text-xl font-bold', result.monthlySavingsIfFloat > 0 ? 'text-emerald-400' : 'text-red-400')}>
                  {result.monthlySavingsIfFloat >= 0 ? '+' : ''}{formatCurrency(Math.abs(result.monthlySavingsIfFloat))}/mo
                </div>
              </div>
            </div>

            {/* LTV and risk */}
            <div className="flex items-center gap-4 text-sm text-slate-400">
              <span>LTV: <strong className="text-white">{((form.loanAmount / form.propertyValue) * 100).toFixed(1)}%</strong></span>
              <span className="text-slate-700">|</span>
              <span>Credit Tier: <strong className="text-white">
                {form.creditScore >= 760 ? 'Excellent' : form.creditScore >= 720 ? 'Good' : form.creditScore >= 680 ? 'Fair' : 'Below Average'}
              </strong></span>
              <span className="text-slate-700">|</span>
              <span>Risk Level: <strong className={cn(result.riskLevel === 'LOW' ? 'text-emerald-400' : result.riskLevel === 'HIGH' ? 'text-red-400' : 'text-amber-400')}>{result.riskLevel}</strong></span>
            </div>

            <p className="text-xs text-slate-600">
              Disclaimer: This analysis is for educational purposes only and does not constitute financial advice. Rates shown are estimates based on current market conditions and credit profile. Actual rates are subject to lender approval, property appraisal, and verification of financial information.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
