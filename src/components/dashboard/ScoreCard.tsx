'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { currentTrendScore } from '@/lib/scoring';
import { cn, getScoreColor } from '@/lib/utils';

export default function ScoreCard() {
  const score = currentTrendScore;
  const { compositeScore, components } = score;

  // Normalize compositeScore to 0-100 for the progress bar
  const normalized = (compositeScore + 100) / 2; // -100→0, 0→50, +100→100

  const scoreColor = getScoreColor(compositeScore);
  const barColor =
    compositeScore <= -30
      ? 'bg-emerald-500'
      : compositeScore < -10
      ? 'bg-emerald-400'
      : compositeScore <= 10
      ? 'bg-amber-400'
      : compositeScore < 30
      ? 'bg-red-400'
      : 'bg-red-500';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Composite Rate Score</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Score display */}
        <div className="text-center">
          <div className={cn('text-6xl font-black tabular-nums', scoreColor)}>
            {compositeScore >= 0 ? '+' : ''}{compositeScore}
          </div>
          <div className="text-xs text-slate-500 mt-1">-100 = Strong Downward · +100 = Strong Upward</div>
        </div>

        {/* Gauge bar */}
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span className="text-emerald-500">DOWNWARD</span>
            <span className="text-amber-500">STABLE</span>
            <span className="text-red-500">UPWARD</span>
          </div>
          <div className="relative h-3 bg-slate-800 rounded-full overflow-hidden">
            {/* Gradient track */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-amber-500 to-red-600 opacity-20 rounded-full" />
            {/* Indicator */}
            <div
              className="absolute top-0 bottom-0 w-3 h-3 rounded-full bg-white shadow-lg border-2 border-slate-900 transition-all duration-500"
              style={{ left: `calc(${normalized}% - 6px)` }}
            />
          </div>
        </div>

        {/* Factor breakdown */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Factor Breakdown</div>
          {components.map((comp) => {
            const contribution = comp.score * comp.weight;
            const isNegative = contribution < 0;
            const barWidth = Math.abs(comp.score / 2) * 100; // score/2 gives 0-100
            return (
              <div key={comp.factor} className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400 truncate flex-1">{comp.factor}</span>
                  <div className="flex items-center gap-2 ml-2">
                    <span className="text-xs text-slate-500">{Math.round(comp.weight * 100)}%</span>
                    <span className={cn('text-xs font-semibold tabular-nums w-12 text-right', isNegative ? 'text-emerald-400' : comp.score > 0 ? 'text-red-400' : 'text-amber-400')}>
                      {contribution >= 0 ? '+' : ''}{(contribution * 50).toFixed(0)}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      isNegative ? 'bg-emerald-500' : comp.score > 0 ? 'bg-red-500' : 'bg-amber-500'
                    )}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
