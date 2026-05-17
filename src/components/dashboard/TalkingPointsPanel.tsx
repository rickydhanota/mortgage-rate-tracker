'use client';

import { useState } from 'react';
import { Copy, Check, Users, Home } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { currentTrendScore } from '@/lib/scoring';
import { cn } from '@/lib/utils';

const realtorPoints = [
  'I can confirm with confidence whether rates favor locking now or if waiting makes sense for your clients.',
  'The current market data suggests buyers who are ready to close within 60 days should be aware of the lock recommendation.',
  'I\'m tracking all key economic releases (CPI, Fed meetings, jobs data) so you and your clients stay informed.',
  'Rate volatility has been manageable — clients can transact with reasonable certainty about their payment.',
  'I\'ll send you a weekly market update so you can advise buyers proactively on timing.',
  'For listings with assumable mortgages, the current rate environment makes these particularly attractive to highlight.',
];

export default function TalkingPointsPanel() {
  const [audience, setAudience] = useState<'borrowers' | 'realtors'>('borrowers');
  const [copied, setCopied] = useState(false);
  const score = currentTrendScore;

  const points = audience === 'borrowers' ? score.talkingPoints : realtorPoints;

  const handleCopy = () => {
    const text = points.map((p, i) => `${i + 1}. ${p}`).join('\n');
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <Card className="col-span-full lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Today&apos;s Talking Points</CardTitle>
        <div className="flex items-center gap-2">
          {/* Audience toggle */}
          <div className="flex bg-slate-800 rounded-lg p-1 gap-1">
            <button
              onClick={() => setAudience('borrowers')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                audience === 'borrowers' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <Home className="w-3 h-3" />
              Borrowers
            </button>
            <button
              onClick={() => setAudience('realtors')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                audience === 'realtors' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <Users className="w-3 h-3" />
              Realtors
            </button>
          </div>
          <Button variant="outline" size="sm" onClick={handleCopy} className="h-8 text-xs">
            {copied ? <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
            {copied ? 'Copied!' : 'Copy All'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-2.5">
          {points.map((point, i) => (
            <li key={i} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/40 border border-slate-800">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-600/20 text-blue-400 text-xs font-bold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              <p className="text-sm text-slate-300 leading-relaxed">{point}</p>
            </li>
          ))}
        </ul>
        <div className="mt-3 text-xs text-slate-600 text-center">
          Generated from live market analysis · Always verify with current rate sheets
        </div>
      </CardContent>
    </Card>
  );
}
