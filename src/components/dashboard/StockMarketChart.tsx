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

interface StockPoint { date: string; sp500: number; sp500Change: number; dow: number; dowChange: number; nasdaq: number; nasdaqChange: number }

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
          <span className="text-white font-semibold">{p.value.toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
}

export default function StockMarketChart() {
  const [period, setPeriod] = useState<'7D' | '30D' | '90D'>('30D');
  const [raw, setRaw] = useState<StockPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stocks')
      .then((r) => r.json())
      .then((json) => { setRaw(json.data ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const days = DAYS_MAP[period];
  const data = raw.slice(-days).map((r) => ({
    date: format(new Date(r.date + 'T12:00:00'), 'MMM d'),
    'S&P 500': r.sp500,
    'Dow': r.dow,
    'Nasdaq': r.nasdaq,
  }));

  const latest = raw[raw.length - 1];
  const periodStart = raw[Math.max(0, raw.length - days)];
  const sp500Change = latest && periodStart ? ((latest.sp500 - periodStart.sp500) / periodStart.sp500 * 100).toFixed(1) : '0.0';

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Stock Market (Indexed)</CardTitle>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-3">
            {latest && (
              <>
                <div className="flex items-baseline gap-1">
                  <span className="text-xs text-slate-500">S&P:</span>
                  <span className={`text-sm font-semibold ${Number(sp500Change) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {Number(sp500Change) >= 0 ? '+' : ''}{sp500Change}%
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xs text-slate-500">Dow:</span>
                  <span className={`text-sm font-semibold ${latest.dow >= (periodStart?.dow ?? latest.dow) ? 'text-emerald-400' : 'text-red-400'}`}>
                    {latest.dow.toFixed(1)}
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xs text-slate-500">Nasdaq:</span>
                  <span className={`text-sm font-semibold ${latest.nasdaq >= (periodStart?.nasdaq ?? latest.nasdaq) ? 'text-emerald-400' : 'text-red-400'}`}>
                    {latest.nasdaq.toFixed(1)}
                  </span>
                </div>
              </>
            )}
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
          Indexed to 100 at period start. Stock rallies = risk-on = upward rate pressure. Stock selloffs = flight to bonds = downward rate pressure.
        </div>
        {loading ? (
          <div className="h-[200px] animate-pulse bg-slate-800/50 rounded-lg" />
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false}
                interval={days <= 7 ? 0 : days <= 30 ? 4 : 10} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false}
                domain={['auto', 'auto']} tickFormatter={(v: number) => v.toFixed(0)} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px', color: '#94a3b8' }} />
              <ReferenceLine y={100} stroke="#334155" strokeDasharray="3 3" strokeWidth={1} />
              <Line type="monotone" dataKey="S&P 500" stroke="#60a5fa" strokeWidth={2} dot={false} activeDot={{ r: 3 }} />
              <Line type="monotone" dataKey="Dow" stroke="#34d399" strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />
              <Line type="monotone" dataKey="Nasdaq" stroke="#f472b6" strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
