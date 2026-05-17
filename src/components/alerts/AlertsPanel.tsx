'use client';

import { useState } from 'react';
import { Bell, BellOff, Plus, Trash2, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { defaultAlerts } from '@/lib/mock-data';
import { Alert } from '@/lib/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const alertTypeLabel: Record<Alert['type'], string> = {
  RATE_CHANGE: 'Rate Change',
  SCORE_THRESHOLD: 'Score Threshold',
  NEWS_EVENT: 'High-Impact News',
};

const alertTypeBg: Record<Alert['type'], string> = {
  RATE_CHANGE: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
  SCORE_THRESHOLD: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
  NEWS_EVENT: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
};

const alertHistory = [
  { id: 'h1', date: '2026-05-15', message: 'HIGH-impact news: Fed signals two rate cuts. Score moved to -42.', type: 'NEWS_EVENT' as const },
  { id: 'h2', date: '2026-05-10', message: 'Rate dropped 0.13% today (threshold: 0.125%). Consider client outreach.', type: 'RATE_CHANGE' as const },
  { id: 'h3', date: '2026-05-02', message: 'Jobs report miss — score moved to -38, below -30 threshold.', type: 'SCORE_THRESHOLD' as const },
  { id: 'h4', date: '2026-04-10', message: 'CPI surprise: rate dropped 0.18% in 2 days. Float recommendation active.', type: 'RATE_CHANGE' as const },
];

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState<Alert[]>(defaultAlerts);

  const toggleAlert = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  };

  const removeAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Active Alerts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Active Alerts ({alerts.filter(a => a.enabled).length})</CardTitle>
          <Button size="sm" className="gap-2 text-xs">
            <Plus className="w-3.5 h-3.5" />
            New Alert
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={cn(
                'flex items-start gap-3 p-4 rounded-xl border transition-all',
                alert.enabled ? 'bg-slate-800/40 border-slate-700' : 'bg-slate-900/40 border-slate-800 opacity-60'
              )}
            >
              <div className={cn('rounded-lg border p-2 flex-shrink-0', alertTypeBg[alert.type])}>
                <Bell className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge className={cn('text-xs border mb-1.5', alertTypeBg[alert.type])}>
                      {alertTypeLabel[alert.type]}
                    </Badge>
                    <p className="text-sm text-slate-300">{alert.message}</p>
                    {alert.lastTriggered && (
                      <div className="flex items-center gap-1 mt-1.5 text-xs text-slate-500">
                        <Clock className="w-3 h-3" />
                        Last triggered: {format(new Date(alert.lastTriggered), 'MMM d, yyyy')}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => toggleAlert(alert.id)}
                      className={cn(
                        'rounded-full p-1.5 transition-colors',
                        alert.enabled ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-slate-600 hover:bg-slate-700'
                      )}
                    >
                      {alert.enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => removeAlert(alert.id)}
                      className="rounded-full p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {alerts.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No alerts configured.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Alert Configuration Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Alert Thresholds Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              {
                title: 'Rate Change Alert',
                desc: 'Triggers when the 30-year fixed rate moves more than your threshold in a single day.',
                example: 'Example: Alert if rate moves ≥ 0.125%',
                color: 'border-blue-500/20 bg-blue-500/5',
              },
              {
                title: 'Score Threshold Alert',
                desc: 'Triggers when the composite trend score crosses a set level (e.g., -40 = strong downward).',
                example: 'Example: Alert when score < -30',
                color: 'border-purple-500/20 bg-purple-500/5',
              },
              {
                title: 'High-Impact News',
                desc: 'Triggers on any HIGH-impact market event (Fed decisions, major CPI surprises, etc.).',
                example: 'Example: Any HIGH-impact event',
                color: 'border-amber-500/20 bg-amber-500/5',
              },
            ].map((tip) => (
              <div key={tip.title} className={cn('rounded-xl border p-4', tip.color)}>
                <p className="text-sm font-semibold text-white mb-1.5">{tip.title}</p>
                <p className="text-xs text-slate-400 leading-relaxed mb-2">{tip.desc}</p>
                <p className="text-xs text-slate-500 italic">{tip.example}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alert History */}
      <Card>
        <CardHeader>
          <CardTitle>Alert History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {alertHistory.map((item) => (
            <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/30 border border-slate-800">
              <div className={cn('rounded-md border p-1.5 flex-shrink-0', alertTypeBg[item.type])}>
                <Bell className="w-3 h-3" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-300">{item.message}</p>
                <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
                  <Clock className="w-3 h-3" />
                  {format(new Date(item.date), 'MMMM d, yyyy')}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
