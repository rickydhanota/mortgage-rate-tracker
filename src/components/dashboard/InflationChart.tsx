'use client';

import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';

interface InflationPoint { date: string; cpi: number; coreCpi: number; pce: number; cpiYoY: number; pceYoY: number }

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
          <span className="text-white font-semibold">{p.value.toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}

export default function InflationChart() {
  const [raw, setRaw] = useState<InflationPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/inflation')
      .then((r) => r.json())
      .then((json) => { setRaw(json.data ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const data = raw.map((r) => ({
    date: format(new Date(r.date + 'T12:00:00'), 'MMM yy'),
    'CPI (YoY)': r.cpiYoY,
    'PCE (YoY)': r.pceYoY,
  }));

  const latest = raw[raw.length - 1];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Inflation Indicators</CardTitle>
        {latest && (
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-white">{latest.cpiYoY.toFixed(1)}%</span>
              <span className="text-xs text-slate-500">CPI YoY</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-semibold text-slate-300">{latest.pceYoY.toFixed(1)}%</span>
              <span className="text-xs text-slate-500">PCE YoY</span>
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="text-xs text-slate-500 mb-3 bg-slate-800/50 rounded-lg p-2.5">
          Fed target: 2.0%. When inflation falls toward target, rate cuts become more likely — downward pressure on mortgage rates.
        </div>
        {loading ? (
          <div className="h-[200px] animate-pulse bg-slate-800/50 rounded-lg" />
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false}
                interval={3} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false}
                tickFormatter={(v: number) => `${v}%`} domain={['auto', 'auto']} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '11px', color: '#94a3b8' }} />
              <ReferenceLine y={2.0} stroke="#10b981" strokeDasharray="4 4" strokeWidth={1.5}
                label={{ value: 'Fed Target 2%', fill: '#10b981', fontSize: 10, position: 'insideTopRight' }} />
              <Line type="monotone" dataKey="CPI (YoY)" stroke="#f87171" strokeWidth={2} dot={{ r: 2 }} activeDot={{ r: 4 }} />
              <Line type="monotone" dataKey="PCE (YoY)" stroke="#a78bfa" strokeWidth={1.5} dot={{ r: 2 }} activeDot={{ r: 3 }} strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
