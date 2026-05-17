'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { currentTrendScore } from '@/lib/scoring';
import { cn } from '@/lib/utils';
import { ShieldCheck, Shield, ShieldAlert } from 'lucide-react';

const confidenceConfig = {
  HIGH: {
    label: 'High Confidence',
    description: 'Multiple independent signals are aligned. The directional bias is clear and consistent.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    icon: ShieldCheck,
    bars: 3,
  },
  MEDIUM: {
    label: 'Medium Confidence',
    description: 'Most signals agree on direction, but some conflicting indicators introduce uncertainty.',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20',
    icon: Shield,
    bars: 2,
  },
  LOW: {
    label: 'Low Confidence',
    description: 'Mixed signals across factors. Direction is unclear — recommend monitoring closely.',
    color: 'text-slate-400',
    bg: 'bg-slate-700/30 border-slate-600/20',
    icon: ShieldAlert,
    bars: 1,
  },
};

export default function ConfidenceGauge() {
  const score = currentTrendScore;
  const config = confidenceConfig[score.confidence];
  const Icon = config.icon;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Signal Confidence</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Visual indicator */}
        <div className={cn('rounded-xl border p-4 text-center', config.bg)}>
          <Icon className={cn('w-8 h-8 mx-auto mb-2', config.color)} />
          <div className={cn('text-xl font-black', config.color)}>{config.label.toUpperCase()}</div>
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {[1, 2, 3].map((bar) => (
              <div
                key={bar}
                className={cn(
                  'h-2 w-8 rounded-full transition-all',
                  bar <= config.bars ? config.color.replace('text-', 'bg-') : 'bg-slate-700'
                )}
              />
            ))}
          </div>
        </div>

        {/* Explanation */}
        <p className="text-sm text-slate-400 leading-relaxed">{config.description}</p>

        {/* Factor agreement */}
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Signal Agreement</div>
          <div className="space-y-1.5">
            {score.components.map((comp) => {
              const isNegative = comp.score < 0;
              const isPositive = comp.score > 0;
              return (
                <div key={comp.factor} className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 truncate flex-1">{comp.factor}</span>
                  <span className={cn(
                    'text-xs font-semibold ml-2',
                    isNegative ? 'text-emerald-400' : isPositive ? 'text-red-400' : 'text-amber-400'
                  )}>
                    {isNegative ? '▼ Down' : isPositive ? '▲ Up' : '→ Neutral'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-xs text-slate-600 text-center">
          Confidence increases when all factors align
        </div>
      </CardContent>
    </Card>
  );
}
