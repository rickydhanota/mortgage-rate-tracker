'use client';

import { useState, useEffect } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';

const DAYS_MAP: Record<string, number> = { '7D': 7, '30D': 30, '90D': 90 };

interface TreasuryPoint { date: string; yield10yr: number; yield2yr: number; yield30yr: number; spread: number }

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

export default function TreasuryChart() {
  const [period, setPeriod] = useState<'7D' | '30D' | '90D'>('30D');
  const [raw, setRaw] = useState<TreasuryPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/treasury')
      .then((r) => r.json())
      .then((json) => { setRaw(json.data ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const days = DAYS_MAP[period];
  const data = raw.slice(-days).map((r) => ({
    date: format(new Date(r.date + 'T12:00:00'), 'MMM d'),
    '10yr': r.yield10yr,
    '2yr': r.yield2yr,
    '30yr': r.yield30yr,
  }));

  const latest = raw[raw.length - 1];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Treasury Yields</CardTitle>
          {latest && (
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-white">{latest.yield10yr.toFixed(2)}%</span>
                <span className="text-xs text-slate-500">10yr</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-semibold text-slate-300">{latest.yield2yr.toFixed(2)}%</span>
                <span className="text-xs text-slate-500">2yr</span>
              </div>
              <div className="text-xs text-slate-500">
                Spread: <span className={latest.spread < 0 ? 'text-red-400' : 'text-emerald-400'}>
                  {latest.spread >= 0 ? '+' : ''}{latest.spread.toFixed(2)}%
                </span>
              </div>
            </div>
          )}
        </div>
        <Tabs value={period} onValueChange={(v) => setPeriod(v as '7D' | '30D' | '90D')}>
          <TabsList className="h-7">
            <TabsTrigger value="7D" className="text-xs px-2.5 h-6">7D</TabsTrigger>
            <TabsTrigger value="30D" className="text-xs px-2.5 h-6">30D</TabsTrigger>
            <TabsTrigger value="90D" className="text-xs px-2.5 h-6">90D</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <div className="text-xs text-slate-500 mb-3 bg-slate-800/50 rounded-lg p-2.5">
          Treasury yields are the primary driver of mortgage rates. When the 10yr yield falls, mortgage rates typically follow within days.
        </div>
        {loading ? (
          <div className="h-[220px] animate-pulse bg-slate-800/50 rounded-lg" />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false}
                interval={days <= 7 ? 0 : days <= 30 ? 4 : 10} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false}
                domain={['auto', 'auto']} tickFormatter={(v: number) => `${v.toFixed(1)}%`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px', color: '#94a3b8' }} />
              <ReferenceLine y={0} stroke="#334155" strokeWidth={1} />
              <Line type="monotone" dataKey="10yr" stroke="#f59e0b" strokeWidth={2} dot={false} activeDot={{ r: 3 }} />
              <Line type="monotone" dataKey="2yr" stroke="#a78bfa" strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />
              <Line type="monotone" dataKey="30yr" stroke="#fb923c" strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
