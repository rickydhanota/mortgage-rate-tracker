'use client';

import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mbsData, currentMarketData } from '@/lib/mock-data';
import { format } from 'date-fns';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const DAYS_MAP: Record<string, number> = { '7D': 7, '30D': 30, '90D': 90 };

interface TooltipPayload {
  color: string;
  name: string;
  value: number;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-slate-400 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-slate-300">Price:</span>
          <span className="text-white font-semibold">{Number(p.value).toFixed(2)}</span>
        </div>
      ))}
    </div>
  );
}

export default function MBSChart() {
  const [period, setPeriod] = useState<'7D' | '30D' | '90D'>('30D');
  const days = DAYS_MAP[period];
  const data = mbsData.slice(-days).map((r) => ({
    date: format(new Date(r.date), 'MMM d'),
    Price: r.price,
  }));

  const latest = mbsData[mbsData.length - 1];
  const isUp = latest.change >= 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>MBS Prices (6.0% Coupon)</CardTitle>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-white">{latest.price.toFixed(2)}</span>
            <div className={cn('flex items-center gap-1 text-sm font-semibold', isUp ? 'text-emerald-400' : 'text-red-400')}>
              {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {isUp ? '+' : ''}{latest.change.toFixed(2)} ({isUp ? '+' : ''}{latest.changePercent.toFixed(2)}%)
            </div>
          </div>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as '7D' | '30D' | '90D')}>
            <TabsList className="h-7">
              <TabsTrigger value="7D" className="text-xs px-2.5 h-6">7D</TabsTrigger>
              <TabsTrigger value="30D" className="text-xs px-2.5 h-6">30D</TabsTrigger>
              <TabsTrigger value="90D" className="text-xs px-2.5 h-6">90D</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-xs text-slate-500 mb-3 bg-slate-800/50 rounded-lg p-2.5">
          Rising MBS prices → lenders offer lower mortgage rates. Falling MBS prices → rates rise. MBS prices move inverse to mortgage rate direction.
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
            <defs>
              <linearGradient id="mbsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval={days <= 7 ? 0 : days <= 30 ? 6 : 14}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="Price"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#mbsGrad)"
              dot={false}
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
