'use client';

import { Calendar, Zap, Briefcase, BarChart2, DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { upcomingEvents } from '@/lib/mock-data';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { UpcomingEvent } from '@/lib/types';

const typeIcons: Record<UpcomingEvent['type'], React.ComponentType<{ className?: string }>> = {
  FED_MEETING: Zap,
  CPI_RELEASE: BarChart2,
  JOBS_REPORT: Briefcase,
  GDP_RELEASE: DollarSign,
  OTHER: Calendar,
};

const typeColors: Record<UpcomingEvent['type'], string> = {
  FED_MEETING: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  CPI_RELEASE: 'text-red-400 bg-red-500/10 border-red-500/20',
  JOBS_REPORT: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  GDP_RELEASE: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  OTHER: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
};

const impactBadgeVariant: Record<string, 'destructive' | 'warning' | 'default'> = {
  HIGH: 'destructive',
  MEDIUM: 'warning',
  LOW: 'default',
};

export default function MarketEventTimeline() {
  const now = new Date('2026-05-16');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Market Events</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {upcomingEvents.map((event) => {
          const eventDate = new Date(event.date);
          const daysUntil = differenceInDays(eventDate, now);
          const Icon = typeIcons[event.type];
          const colorClass = typeColors[event.type];

          return (
            <div key={event.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/30 border border-slate-800">
              <div className={cn('rounded-lg border p-2 flex-shrink-0', colorClass)}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-200">{event.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {format(eventDate, 'MMMM d, yyyy')} · {daysUntil} days away
                    </p>
                  </div>
                  <Badge variant={impactBadgeVariant[event.expectedImpact]} className="text-xs flex-shrink-0">
                    {event.expectedImpact}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{event.description}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
