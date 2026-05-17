'use client';

import { useState, useEffect } from 'react';
import {
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ReferenceLine, Area, AreaChart, Line,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';

const DAYS_MAP: Record<string, number> = { '7D': 7, '30D': 30, '90D': 90 };

interface RatePoint { date: string; rate30yr: number; rate15yr: number }

interface TooltipPayload { color: string; name: string; value: number }
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-slate-400 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-xs">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-slate-300">{p.name}:</span>
          <span className="text-white font-semibold">{p.value.toFixed(2)}%</span>
        </div>
      ))}
    </div>
  );
}

export default function TrendChart() {
  const [period, setPeriod] = useState<'7D' | '30D' | '90D'>('30D');
  const [raw, setRaw] = useState<RatePoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/rates')
      .then((r) => r.json())
      .then((json) => { setRaw(json.data ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const days = DAYS_MAP[period];
  const data = raw.slice(-days).map((r) => ({
    date: format(new Date(r.date + 'T12:00:00'), 'MMM d'),
    '30yr Fixed': r.rate30yr,
    '15yr Fixed': r.rate15yr,
  }));

  const currentRate = raw[raw.length - 1]?.rate30yr ?? 0;

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Mortgage Rate Trends</CardTitle>
        <Tabs value={period} onValueChange={(v) => setPeriod(v as '7D' | '30D' | '90D')}>
          <TabsList className="h-7">
            <TabsTrigger value="7D" className="text-xs px-2.5 h-6">7D</TabsTrigger>
            <TabsTrigger value="30D" className="text-xs px-2.5 h-6">30D</TabsTrigger>
            <TabsTrigger value="90D" className="text-xs px-2.5 h-6">90D</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-[280px] animate-pulse bg-slate-800/50 rounded-lg" />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="grad30yr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false}
                interval={days <= 7 ? 0 : days <= 30 ? 3 : 8} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false}
                domain={['auto', 'auto']} tickFormatter={(v: number) => `${v.toFixed(2)}%`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '12px', fontSize: '12px', color: '#94a3b8' }} />
              {currentRate > 0 && (
                <ReferenceLine y={currentRate} stroke="#60a5fa" strokeDasharray="4 4" strokeWidth={1}
                  label={{ value: `Current: ${currentRate.toFixed(2)}%`, fill: '#60a5fa', fontSize: 10, position: 'insideTopRight' }} />
              )}
              <Area type="monotone" dataKey="30yr Fixed" stroke="#3b82f6" strokeWidth={2}
                fill="url(#grad30yr)" dot={false} activeDot={{ r: 4, fill: '#3b82f6' }} />
              <Line type="monotone" dataKey="15yr Fixed" stroke="#10b981" strokeWidth={1.5}
                dot={false} activeDot={{ r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
