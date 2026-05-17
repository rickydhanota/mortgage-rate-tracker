'use client';

import { MessageSquare, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { currentTrendScore } from '@/lib/scoring';
import { cn } from '@/lib/utils';

export default function BorrowerExplanation() {
  const score = currentTrendScore;

  const accentColor =
    score.direction === 'DECREASING'
      ? 'border-emerald-500/30 bg-emerald-500/5'
      : score.direction === 'INCREASING'
      ? 'border-red-500/30 bg-red-500/5'
      : 'border-amber-500/30 bg-amber-500/5';

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-blue-400" />
          Borrower-Ready Explanation
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={cn('rounded-xl border p-5', accentColor)}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-400 mb-2 uppercase tracking-wider">What to tell your client</p>
              <p className="text-sm text-slate-300 leading-relaxed">{score.borrowerExplanation}</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-600 mt-3 text-center">
          This language is for educational purposes. Always comply with applicable regulations and your company&apos;s compliance guidelines.
        </p>
      </CardContent>
    </Card>
  );
}
