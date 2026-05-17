'use client';

import { useState } from 'react';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { newsEvents } from '@/lib/mock-data';
import { format } from 'date-fns';
import { cn, getImpactBg } from '@/lib/utils';

export default function NewsImpactPanel() {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader>
        <CardTitle>News & Market Events</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 p-4 pt-0">
        {newsEvents.map((event) => {
          const isExpanded = expanded === event.id;
          const DirectionIcon =
            event.direction === 'DOWN' ? TrendingDown : event.direction === 'UP' ? TrendingUp : Minus;
          const directionColor =
            event.direction === 'DOWN'
              ? 'text-emerald-400'
              : event.direction === 'UP'
              ? 'text-red-400'
              : 'text-slate-400';

          return (
            <div
              key={event.id}
              className={cn(
                'rounded-lg border border-slate-800 bg-slate-800/30 transition-all',
                event.direction === 'DOWN' && 'border-l-2 border-l-emerald-500',
                event.direction === 'UP' && 'border-l-2 border-l-red-500',
                event.direction === 'NEUTRAL' && 'border-l-2 border-l-slate-600'
              )}
            >
              <button
                className="w-full text-left p-3 flex items-start gap-3"
                onClick={() => setExpanded(isExpanded ? null : event.id)}
              >
                <DirectionIcon className={cn('w-4 h-4 mt-0.5 flex-shrink-0', directionColor)} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-slate-200 font-medium leading-snug">{event.headline}</p>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <Badge className={cn('text-xs border', getImpactBg(event.impact))}>
                        {event.impact}
                      </Badge>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500">{event.source}</span>
                    <span className="text-slate-700">·</span>
                    <span className="text-xs text-slate-500">
                      {format(new Date(event.date), 'MMM d, yyyy')}
                    </span>
                  </div>
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-3 border-t border-slate-800 pt-2">
                  <p className="text-sm text-slate-400 leading-relaxed">{event.summary}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {event.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs bg-slate-700/50 text-slate-400 rounded px-2 py-0.5"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
