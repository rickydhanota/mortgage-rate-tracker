'use client';

import { useEffect, useState } from 'react';
import { TrendingDown, TrendingUp, Minus, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface MarketSummary {
  currentRate30yr: number;
  currentRate15yr: number;
  rateChange24h: number;
  rateChangeWeek: number;
  rateChangeMonth: number;
  lastUpdated: string;
  trend: {
    direction: 'INCREASING' | 'DECREASING' | 'STABLE';
    confidence: 'HIGH' | 'MEDIUM' | 'LOW';
    action: 'LOCK' | 'FLOAT' | 'MONITOR';
    explanation: string;
    compositeScore: number;
  };
}

export default function RateDirectionCard() {
  const [data, setData] = useState<MarketSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/market-summary')
      .then((r) => r.json())
      .then((json) => { setData(json); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Card className="bg-slate-900 border-slate-800 col-span-full lg:col-span-2">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-slate-800 rounded-lg w-48" />
            <div className="h-16 bg-slate-800 rounded-lg w-40" />
            <div className="h-4 bg-slate-800 rounded w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const { trend, currentRate30yr, rateChangeWeek, rateChangeMonth, lastUpdated } = data;
  const isDecreasing = trend.direction === 'DECREASING';
  const isIncreasing = trend.direction === 'INCREASING';

  const DirectionIcon = isDecreasing ? TrendingDown : isIncreasing ? TrendingUp : Minus;
  const bgGradient = isDecreasing ? 'from-emerald-950/50 to-slate-900' : isIncreasing ? 'from-red-950/50 to-slate-900' : 'from-amber-950/30 to-slate-900';
  const accentColor = isDecreasing ? 'text-emerald-400' : isIncreasing ? 'text-red-400' : 'text-amber-400';
  const borderColor = isDecreasing ? 'border-emerald-500/30' : isIncreasing ? 'border-red-500/30' : 'border-amber-500/30';
  const iconBg = isDecreasing ? 'bg-emerald-500/20' : isIncreasing ? 'bg-red-500/20' : 'bg-amber-500/20';
  const actionColor = trend.action === 'FLOAT' ? 'bg-emerald-600 text-white' : trend.action === 'LOCK' ? 'bg-blue-600 text-white' : 'bg-amber-600 text-white';
  const confidenceBadge = trend.confidence === 'HIGH' ? 'success' : trend.confidence === 'MEDIUM' ? 'warning' : 'default';
  const directionLabel = isDecreasing ? 'RATES DECREASING' : isIncreasing ? 'RATES INCREASING' : 'RATES STABLE';

  return (
    <Card className={cn('bg-gradient-to-br border col-span-full lg:col-span-2', bgGradient, borderColor)}>
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className={cn('rounded-xl p-3', iconBg)}>
                <DirectionIcon className={cn('w-8 h-8', accentColor)} />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Market Direction</div>
                <div className={cn('text-2xl font-black tracking-tight', accentColor)}>{directionLabel}</div>
              </div>
            </div>

            <div className="flex items-baseline gap-3 mb-3">
              <span className="text-5xl font-black text-white">{currentRate30yr.toFixed(2)}%</span>
              <div>
                <div className="text-xs text-slate-500 mb-0.5">30-Year Fixed</div>
                <div className="text-xs text-slate-500">Freddie Mac PMMS</div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-400">
              <span className="text-slate-500">7-day:</span>
              <span className={cn('font-medium', rateChangeWeek < 0 ? 'text-emerald-400' : rateChangeWeek > 0 ? 'text-red-400' : 'text-slate-400')}>
                {rateChangeWeek >= 0 ? '+' : ''}{rateChangeWeek.toFixed(2)}%
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-500">30-day:</span>
              <span className={cn('font-medium', rateChangeMonth < 0 ? 'text-emerald-400' : rateChangeMonth > 0 ? 'text-red-400' : 'text-slate-400')}>
                {rateChangeMonth >= 0 ? '+' : ''}{rateChangeMonth.toFixed(2)}%
              </span>
            </div>
          </div>

          <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3">
            <Badge variant={confidenceBadge as 'success' | 'warning' | 'default'} className="text-xs">
              {trend.confidence} CONFIDENCE
            </Badge>
            <div className={cn('rounded-xl px-5 py-3 font-black text-lg text-center min-w-[120px] cursor-default', actionColor)}>
              {trend.action === 'FLOAT' ? 'FLOAT' : trend.action === 'LOCK' ? 'LOCK NOW' : 'MONITOR'}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="w-3 h-3" />
              {format(new Date(lastUpdated), 'MMM d, h:mm a')}
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-400 leading-relaxed border-t border-slate-800 pt-4">
          {trend.explanation}
        </p>
      </CardContent>
    </Card>
  );
}
