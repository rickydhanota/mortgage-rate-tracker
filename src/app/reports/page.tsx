'use client';

import Header from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, FileText, TrendingDown, Calendar } from 'lucide-react';
import { mortgageRates } from '@/lib/mock-data';
import { currentTrendScore } from '@/lib/scoring';
import { format } from 'date-fns';
import { formatRate } from '@/lib/utils';

const weeklyReports = [
  {
    id: '1',
    week: 'May 12–16, 2026',
    direction: 'DECREASING' as const,
    startRate: 6.68,
    endRate: 6.62,
    change: -0.06,
    highlight: 'Fed signals two potential cuts; CPI came in below forecast at 2.4%.',
  },
  {
    id: '2',
    week: 'May 5–9, 2026',
    direction: 'DECREASING' as const,
    startRate: 6.72,
    endRate: 6.68,
    change: -0.04,
    highlight: 'Jobs report showed cooling labor market with 185K jobs added vs 195K forecast.',
  },
  {
    id: '3',
    week: 'Apr 28 – May 2, 2026',
    direction: 'STABLE' as const,
    startRate: 6.74,
    endRate: 6.72,
    change: -0.02,
    highlight: 'GDP revised to 2.1%, PCE in line with expectations. Market in wait-and-see mode.',
  },
  {
    id: '4',
    week: 'Apr 21–25, 2026',
    direction: 'DECREASING' as const,
    startRate: 6.80,
    endRate: 6.74,
    change: -0.06,
    highlight: 'Strong Treasury auction demand pushed 10yr yield lower. PCE trending toward target.',
  },
];

// Build historical comparison table from mock data
const monthlyComparison = [
  { period: 'May 2026 (MTD)', rate30yr: 6.62, rate15yr: 6.07, arm5: 5.87, change: -0.12 },
  { period: 'April 2026', rate30yr: 6.74, rate15yr: 6.19, arm5: 5.99, change: -0.14 },
  { period: 'March 2026', rate30yr: 6.88, rate15yr: 6.33, arm5: 6.13, change: -0.08 },
  { period: 'February 2026', rate30yr: 6.96, rate15yr: 6.41, arm5: 6.21, change: +0.06 },
  { period: 'January 2026', rate30yr: 6.90, rate15yr: 6.35, arm5: 6.15, change: -0.15 },
  { period: 'December 2025', rate30yr: 7.05, rate15yr: 6.50, arm5: 6.30, change: +0.12 },
];

export default function ReportsPage() {
  const score = currentTrendScore;

  return (
    <>
      <Header
        title="Reports"
        subtitle="Weekly summaries and historical rate comparisons"
      />
      <div className="p-4 lg:p-6 space-y-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Generate Report CTA */}
          <Card className="bg-gradient-to-br from-blue-950/50 to-slate-900 border-blue-500/20">
            <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5">
              <div>
                <div className="text-xs text-blue-400 font-semibold uppercase tracking-wider mb-1">Weekly Market Report</div>
                <h3 className="text-lg font-bold text-white">Week of May 12–16, 2026</h3>
                <p className="text-sm text-slate-400 mt-1">
                  Composite score: <strong className="text-emerald-400">{score.compositeScore}</strong> ·{' '}
                  Direction: <strong className="text-emerald-400">{score.direction}</strong> ·{' '}
                  Action: <strong className="text-emerald-400">{score.action}</strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" className="gap-2 text-sm">
                  <FileText className="w-4 h-4" />
                  Preview
                </Button>
                <Button className="gap-2 text-sm">
                  <Download className="w-4 h-4" />
                  Export PDF
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Reports Archive */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Report Archive</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {weeklyReports.map((report) => {
                const isDecreasing = report.direction === 'DECREASING';
                const isIncreasing = !isDecreasing && report.direction !== 'STABLE';
                return (
                  <div
                    key={report.id}
                    className="flex items-start gap-4 p-4 rounded-xl bg-slate-800/30 border border-slate-800"
                  >
                    <div className="flex-shrink-0">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span className="text-xs text-slate-500">{report.week}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-lg font-bold text-white">{formatRate(report.endRate)}</span>
                        <span className={`text-sm font-semibold ${report.change < 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {report.change >= 0 ? '+' : ''}{report.change.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-300 leading-relaxed">{report.highlight}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <Badge
                        variant={isDecreasing ? 'success' : isIncreasing ? 'destructive' : 'warning'}
                        className="text-xs"
                      >
                        {report.direction}
                      </Badge>
                      <Button variant="ghost" size="sm" className="text-xs h-7 gap-1.5">
                        <Download className="w-3 h-3" />
                        PDF
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Historical Rate Table */}
          <Card>
            <CardHeader>
              <CardTitle>Historical Rate Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3">Period</th>
                      <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3">30yr Fixed</th>
                      <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3">15yr Fixed</th>
                      <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3">5/1 ARM</th>
                      <th className="text-right text-xs font-semibold text-slate-400 uppercase tracking-wider pb-3">MoM Change</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {monthlyComparison.map((row, i) => (
                      <tr key={row.period} className={i === 0 ? 'bg-blue-500/5' : ''}>
                        <td className="py-3 text-slate-300 font-medium">
                          {row.period}
                          {i === 0 && <Badge variant="info" className="ml-2 text-xs">Current</Badge>}
                        </td>
                        <td className="py-3 text-right font-semibold text-white">{formatRate(row.rate30yr)}</td>
                        <td className="py-3 text-right text-slate-300">{formatRate(row.rate15yr)}</td>
                        <td className="py-3 text-right text-slate-300">{formatRate(row.arm5)}</td>
                        <td className={`py-3 text-right font-semibold ${row.change < 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {row.change >= 0 ? '+' : ''}{row.change.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Current Period Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Current Period Summary (Generated)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="prose prose-sm prose-invert max-w-none">
                <div className="bg-slate-800/30 rounded-xl border border-slate-800 p-5">
                  <h4 className="text-base font-semibold text-white mb-3">
                    MortgageIQ Weekly Market Summary — Week of May 12, 2026
                  </h4>
                  <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                    <p>
                      <strong className="text-white">Rate Movement:</strong> The 30-year fixed mortgage rate fell 6bps this week to 6.62%,
                      bringing the 30-day decline to 18bps. The 15-year fixed sits at 6.07% and the 5/1 ARM at 5.87%.
                    </p>
                    <p>
                      <strong className="text-white">Key Drivers This Week:</strong> The biggest market-moving event was Wednesday&apos;s Federal
                      Reserve statement, which maintained rates but updated the dot plot to suggest two potential rate cuts in 2026.
                      Additionally, April CPI came in at 2.4% YoY — below the 2.5% forecast — reinforcing the disinflationary trend.
                    </p>
                    <p>
                      <strong className="text-white">MortgageIQ Score:</strong> The composite trend score moved to {score.compositeScore},
                      indicating a {score.direction.toLowerCase()} rate environment with {score.confidence.toLowerCase()} confidence.
                      The recommended client strategy is to {score.action.toLowerCase()} rates.
                    </p>
                    <p>
                      <strong className="text-white">Outlook:</strong> The next major market event is the April PCE release on May 22nd,
                      followed by the May jobs report on June 5th. If PCE comes in below 2.3%, we may see another leg down in rates.
                      The June FOMC meeting will be pivotal — markets are currently pricing a 45% chance of a 25bps cut.
                    </p>
                  </div>
                </div>
              </div>
              <Button className="gap-2">
                <Download className="w-4 h-4" />
                Export Full Report as PDF
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
