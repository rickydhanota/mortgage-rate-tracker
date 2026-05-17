'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  LineChart,
  Users,
  FileText,
  Bell,
  Settings,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { currentTrendScore } from '@/lib/scoring';
import { currentMarketData } from '@/lib/mock-data';
import { format } from 'date-fns';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/charts', label: 'Rate Charts', icon: LineChart },
  { href: '/scenarios', label: 'Scenarios', icon: Users },
  { href: '/reports', label: 'Reports', icon: FileText },
  { href: '/alerts', label: 'Alerts', icon: Bell },
];

export default function Sidebar() {
  const pathname = usePathname();
  const score = currentTrendScore;
  const isDecreasing = score.direction === 'DECREASING';
  const isIncreasing = score.direction === 'INCREASING';

  const DirectionIcon = isDecreasing ? TrendingDown : isIncreasing ? TrendingUp : Minus;
  const directionColor = isDecreasing ? 'text-emerald-400' : isIncreasing ? 'text-red-400' : 'text-amber-400';
  const directionBg = isDecreasing ? 'bg-emerald-500/10 border-emerald-500/20' : isIncreasing ? 'bg-red-500/10 border-red-500/20' : 'bg-amber-500/10 border-amber-500/20';

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-slate-950 border-r border-slate-800 h-screen sticky top-0">
      {/* Logo */}
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <LineChart className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-white font-bold text-base leading-none">MortgageIQ</div>
            <div className="text-slate-500 text-xs mt-0.5">Rate Intelligence</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 pt-3 pb-2">
          Navigation
        </div>
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}

        <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 pt-5 pb-2">
          Settings
        </div>
        {[{ href: '/settings', label: 'Settings', icon: Settings }].map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Market Summary Footer */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        {/* Current Rate */}
        <div className={cn('rounded-lg border p-3', directionBg)}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-slate-500 font-medium">30YR FIXED</span>
            <DirectionIcon className={cn('w-3.5 h-3.5', directionColor)} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-white">{currentMarketData.currentRate30yr.toFixed(2)}%</span>
            <span className={cn('text-xs font-medium', directionColor)}>
              {currentMarketData.rateChange24h >= 0 ? '+' : ''}{currentMarketData.rateChange24h.toFixed(2)}% today
            </span>
          </div>
          <div className={cn('text-xs font-semibold mt-1', directionColor)}>
            {score.direction} — {score.action}
          </div>
        </div>

        {/* Last Updated */}
        <div className="text-center">
          <div className="text-xs text-slate-600">
            Updated {format(new Date(currentMarketData.lastUpdated), 'MMM d, h:mm a')}
          </div>
        </div>
      </div>
    </aside>
  );
}
