import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRate(rate: number): string {
  return `${rate.toFixed(2)}%`;
}

export function formatChange(change: number, showSign = true): string {
  const sign = change >= 0 ? '+' : '';
  return `${showSign ? sign : ''}${change.toFixed(2)}%`;
}

export function formatBps(change: number): string {
  const bps = Math.round(change * 100);
  const sign = bps >= 0 ? '+' : '';
  return `${sign}${bps} bps`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(n: number, decimals = 2): string {
  return n.toFixed(decimals);
}

export function calculateMonthlyPayment(principal: number, annualRate: number, termYears: number): number {
  const monthlyRate = annualRate / 100 / 12;
  const numPayments = termYears * 12;
  if (monthlyRate === 0) return principal / numPayments;
  return (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
    (Math.pow(1 + monthlyRate, numPayments) - 1);
}

export function getImpactColor(direction: 'UP' | 'DOWN' | 'NEUTRAL'): string {
  if (direction === 'DOWN') return 'text-emerald-400';
  if (direction === 'UP') return 'text-red-400';
  return 'text-slate-400';
}

export function getImpactBg(impact: 'HIGH' | 'MEDIUM' | 'LOW'): string {
  if (impact === 'HIGH') return 'bg-red-500/20 text-red-400 border-red-500/30';
  if (impact === 'MEDIUM') return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
  return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
}

export function getScoreColor(score: number): string {
  if (score <= -30) return 'text-emerald-400';
  if (score < -10) return 'text-emerald-300';
  if (score <= 10) return 'text-amber-400';
  if (score < 30) return 'text-red-300';
  return 'text-red-400';
}

export function getScoreBg(score: number): string {
  if (score <= -30) return 'bg-emerald-500';
  if (score < -10) return 'bg-emerald-400';
  if (score <= 10) return 'bg-amber-400';
  if (score < 30) return 'bg-red-400';
  return 'bg-red-500';
}

export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n - 3) + '...' : str;
}
