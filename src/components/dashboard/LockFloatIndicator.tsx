'use client';

import { Lock, TrendingDown, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { currentTrendScore } from '@/lib/scoring';
import { cn } from '@/lib/utils';

const options = [
  {
    key: 'LOCK',
    label: 'Lock Now',
    icon: Lock,
    color: 'bg-blue-600 text-white border-blue-500',
    inactiveColor: 'bg-slate-800/50 text-slate-500 border-slate-700',
    description: 'Protect against rising rates. Best when indicators are trending upward.',
    riskLabel: 'MISS SAVINGS',
    riskColor: 'text-blue-400',
  },
  {
    key: 'MONITOR',
    label: 'Monitor',
    icon: Eye,
    color: 'bg-amber-600 text-white border-amber-500',
    inactiveColor: 'bg-slate-800/50 text-slate-500 border-slate-700',
    description: 'Watch the data. Ideal when direction is unclear or market is volatile.',
    riskLabel: 'UNCERTAINTY',
    riskColor: 'text-amber-400',
  },
  {
    key: 'FLOAT',
    label: 'Float Rate',
    icon: TrendingDown,
    color: 'bg-emerald-600 text-white border-emerald-500',
    inactiveColor: 'bg-slate-800/50 text-slate-500 border-slate-700',
    description: 'Wait for potentially lower rates. Best when strong downward signals.',
    riskLabel: 'RATE RISK',
    riskColor: 'text-emerald-400',
  },
];

const riskDescriptions: Record<string, string> = {
  LOCK: 'You protect your rate but may miss out if rates drop further.',
  MONITOR: 'Check in regularly. Be ready to lock if rates tick up.',
  FLOAT: 'Markets can shift quickly. Have a lock trigger point defined.',
};

export default function LockFloatIndicator() {
  const score = currentTrendScore;
  const active = score.action;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lock / Float Decision</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {options.map(({ key, label, icon: Icon, color, inactiveColor, description }) => {
            const isActive = active === key;
            return (
              <div
                key={key}
                className={cn(
                  'rounded-xl border p-3 text-center transition-all',
                  isActive ? color : inactiveColor
                )}
              >
                <Icon className={cn('w-5 h-5 mx-auto mb-2', isActive ? 'text-white' : 'text-slate-600')} />
                <div className={cn('text-xs font-bold', isActive ? 'text-white' : 'text-slate-500')}>{label}</div>
                {isActive && (
                  <div className="text-xs text-white/80 mt-1">CURRENT</div>
                )}
              </div>
            );
          })}
        </div>

        {/* Active explanation */}
        <div className={cn(
          'rounded-lg p-3.5 border',
          active === 'LOCK' ? 'bg-blue-500/10 border-blue-500/20' :
          active === 'FLOAT' ? 'bg-emerald-500/10 border-emerald-500/20' :
          'bg-amber-500/10 border-amber-500/20'
        )}>
          <p className="text-sm text-slate-300 leading-relaxed">
            {options.find(o => o.key === active)?.description}
          </p>
          <div className="mt-2.5 flex items-start gap-2">
            <span className="text-xs text-slate-500 font-medium">RISK:</span>
            <p className="text-xs text-slate-400">{riskDescriptions[active]}</p>
          </div>
        </div>

        {/* Risk meter */}
        <div>
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>Lower Risk</span>
            <span>Higher Risk</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                active === 'LOCK' ? 'w-1/4 bg-blue-500' :
                active === 'MONITOR' ? 'w-1/2 bg-amber-500' :
                'w-3/4 bg-emerald-500'
              )}
            />
          </div>
          <div className="flex justify-between text-xs mt-1">
            <span className={cn(active === 'LOCK' ? 'text-blue-400 font-semibold' : 'text-slate-600')}>Lock</span>
            <span className={cn(active === 'MONITOR' ? 'text-amber-400 font-semibold' : 'text-slate-600')}>Monitor</span>
            <span className={cn(active === 'FLOAT' ? 'text-emerald-400 font-semibold' : 'text-slate-600')}>Float</span>
          </div>
        </div>

        {/* Composite score reference */}
        <div className="text-center text-xs text-slate-500">
          Based on composite score of{' '}
          <span className={cn(
            'font-semibold',
            score.compositeScore < 0 ? 'text-emerald-400' : score.compositeScore > 0 ? 'text-red-400' : 'text-amber-400'
          )}>
            {score.compositeScore >= 0 ? '+' : ''}{score.compositeScore}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
