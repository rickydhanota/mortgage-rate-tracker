'use client';

import { useState } from 'react';
import {
  BookOpen, ChevronDown, ChevronUp, TrendingUp, TrendingDown,
  Minus, AlertCircle, Lock, Anchor, Eye, Zap, Target,
  Activity, BarChart2, DollarSign, Briefcase, Users
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type Tab = 'score' | 'factors' | 'lockfloat' | 'workflow' | 'limits';

const TABS: { id: Tab; label: string }[] = [
  { id: 'score',     label: 'The Score' },
  { id: 'factors',   label: '5 Key Factors' },
  { id: 'lockfloat', label: 'Lock vs Float' },
  { id: 'workflow',  label: 'Daily Workflow' },
  { id: 'limits',    label: "What It Can't Predict" },
];

export default function HowToReadGuide() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('score');

  return (
    <Card className="bg-slate-900 border-slate-700/60">
      {/* Header toggle */}
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-5 py-4 text-left group"
      >
        <div className="flex items-center gap-3">
          <div className="bg-blue-500/15 rounded-lg p-2">
            <BookOpen className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white">How to Read This Dashboard</div>
            <div className="text-xs text-slate-500">Learn what each signal means and how to use it with borrowers</div>
          </div>
        </div>
        <div className="text-slate-500 group-hover:text-slate-300 transition-colors">
          {open ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {/* Expandable content */}
      {open && (
        <CardContent className="px-5 pb-6 pt-0">
          <div className="border-t border-slate-800 pt-5">

            {/* Tab bar */}
            <div className="flex gap-1 flex-wrap mb-6">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab: The Score */}
            {activeTab === 'score' && (
              <div className="space-y-5">
                <p className="text-sm text-slate-300 leading-relaxed">
                  Everything on this dashboard feeds into one number: the <span className="text-white font-semibold">Composite Score</span>, ranging from <span className="text-emerald-400 font-semibold">−100</span> to <span className="text-red-400 font-semibold">+100</span>. Think of it as a tug-of-war between forces pushing rates up vs. down.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-950/40 border border-emerald-700/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingDown className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wide">−30 to −100</span>
                    </div>
                    <div className="text-sm font-semibold text-white mb-1">Rates Decreasing</div>
                    <div className="text-xs text-slate-400">More forces pushing rates down. Floating may get your borrower a better deal.</div>
                  </div>
                  <div className="bg-amber-950/30 border border-amber-700/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Minus className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wide">−10 to +10</span>
                    </div>
                    <div className="text-sm font-semibold text-white mb-1">Rates Stable</div>
                    <div className="text-xs text-slate-400">Mixed signals. No clear direction. Watch and wait before advising a lock or float.</div>
                  </div>
                  <div className="bg-red-950/40 border border-red-700/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-4 h-4 text-red-400" />
                      <span className="text-xs font-bold text-red-400 uppercase tracking-wide">+30 to +100</span>
                    </div>
                    <div className="text-sm font-semibold text-white mb-1">Rates Increasing</div>
                    <div className="text-xs text-slate-400">More forces pushing rates up. Locking sooner protects your borrower.</div>
                  </div>
                </div>

                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/40">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-slate-400 leading-relaxed">
                      The score reflects <span className="text-slate-300">directional bias over the next 7–30 days</span>, not tomorrow morning. A score of +30 means rates are more likely to rise than fall — it doesn't mean they will rise every single day.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: 5 Factors */}
            {activeTab === 'factors' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-400">Each factor contributes a weighted portion to the composite score. Here's what each one means in plain English:</p>

                {[
                  {
                    icon: <BarChart2 className="w-4 h-4 text-blue-400" />,
                    bg: 'bg-blue-950/30 border-blue-700/30',
                    label: '10-Year Treasury Yield',
                    weight: '30% weight — Most Important',
                    weightColor: 'text-blue-400',
                    rule: 'Yield rising → rates go UP. Yield falling → rates go DOWN.',
                    detail: 'Mortgage rates are priced off the 10-year Treasury. When investors sell bonds (yield rises), lenders pass that cost to borrowers. This is the single strongest real-time signal. Watch the Treasury chart daily — if the 10-year moves 10+ basis points in a week, mortgage rates will follow within 1–2 business days.',
                  },
                  {
                    icon: <Target className="w-4 h-4 text-orange-400" />,
                    bg: 'bg-orange-950/30 border-orange-700/30',
                    label: 'Inflation (CPI & PCE)',
                    weight: '20% weight',
                    weightColor: 'text-orange-400',
                    rule: 'CPI above 2.5% → upward pressure. Falling toward 2% → rates may drop.',
                    detail: "The Fed's job is to keep inflation at 2%. When inflation runs hot, the Fed keeps rates high — which keeps mortgage rates high. Every monthly CPI report is a major market event. A \"hotter than expected\" print causes rates to spike within hours. A \"cooler than expected\" print can cause rates to dip.",
                  },
                  {
                    icon: <DollarSign className="w-4 h-4 text-purple-400" />,
                    bg: 'bg-purple-950/30 border-purple-700/30',
                    label: 'Fed Funds Rate & Commentary',
                    weight: '15% weight',
                    weightColor: 'text-purple-400',
                    rule: 'Hawkish Fed talk → rates stay high. Dovish signals → rates may fall.',
                    detail: 'The Fed doesn\'t set mortgage rates directly, but their language moves markets instantly. "Hawkish" means they\'re focused on fighting inflation (bad for rates). "Dovish" means they\'re open to cutting (good for rates). Mark every FOMC meeting date on your calendar — those are the highest-volatility days of the year for mortgage rates.',
                  },
                  {
                    icon: <Activity className="w-4 h-4 text-cyan-400" />,
                    bg: 'bg-cyan-950/30 border-cyan-700/30',
                    label: 'Mortgage-Treasury Spread',
                    weight: '15% weight',
                    weightColor: 'text-cyan-400',
                    rule: 'Spread narrowing → lenders competing → good for borrowers. Spread widening → lenders nervous → rates rise independently.',
                    detail: 'Normal spread between 30yr mortgage rate and 10yr Treasury is 1.5–1.7%. When it\'s above 2%, lenders are charging extra risk premium (often happens during economic uncertainty). A narrowing spread means lenders are getting competitive — you may be able to negotiate pricing even when Treasuries aren\'t moving.',
                  },
                  {
                    icon: <Briefcase className="w-4 h-4 text-emerald-400" />,
                    bg: 'bg-emerald-950/30 border-emerald-700/30',
                    label: 'Employment (Jobs & Unemployment)',
                    weight: '10% weight',
                    weightColor: 'text-emerald-400',
                    rule: 'Strong jobs = Fed holds rates high. Weak jobs report = possible rate relief.',
                    detail: "Non-Farm Payrolls (NFP) is released the first Friday of every month. A strong jobs number signals the economy doesn't need rate cuts yet — bad for borrowers. A weak jobs number gives the Fed cover to cut — good for borrowers. Unemployment rising toward 4.5%+ is typically when the Fed starts cutting.",
                  },
                ].map((f, i) => (
                  <div key={i} className={cn('rounded-xl p-4 border', f.bg)}>
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">{f.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-sm font-semibold text-white">{f.label}</span>
                          <span className={cn('text-xs font-medium', f.weightColor)}>{f.weight}</span>
                        </div>
                        <div className="text-xs font-medium text-slate-300 mb-2 italic">"{f.rule}"</div>
                        <p className="text-xs text-slate-400 leading-relaxed">{f.detail}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tab: Lock vs Float */}
            {activeTab === 'lockfloat' && (
              <div className="space-y-5">
                <p className="text-sm text-slate-400 leading-relaxed">
                  The Lock/Float/Monitor indicator is the tool's bottom-line recommendation based on the composite score. Here's how to explain each option to a borrower:
                </p>

                <div className="space-y-3">
                  <div className="bg-blue-950/30 border border-blue-700/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Lock className="w-4 h-4 text-blue-400" />
                      <span className="text-sm font-bold text-blue-400">LOCK</span>
                      <span className="text-xs text-slate-500 ml-auto">Score above +20</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      Multiple market forces are pushing rates upward. Locking secures today's rate and protects your borrower from paying more if rates continue rising.
                    </p>
                    <div className="bg-slate-900/60 rounded-lg p-3">
                      <div className="text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">What to say to your borrower:</div>
                      <p className="text-xs text-slate-300 italic leading-relaxed">
                        "Based on current market data — Treasury yields are rising and inflation is still above the Fed's target — the indicators suggest rates are more likely to go up than down over the next few weeks. I'd recommend we lock your rate today to protect where you are."
                      </p>
                    </div>
                  </div>

                  <div className="bg-emerald-950/30 border border-emerald-700/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Anchor className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm font-bold text-emerald-400">FLOAT</span>
                      <span className="text-xs text-slate-500 ml-auto">Score below −20</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      Multiple indicators point toward lower rates. Floating (delaying the lock) gives your borrower a chance to capture a better rate — but it carries risk if the market reverses.
                    </p>
                    <div className="bg-slate-900/60 rounded-lg p-3">
                      <div className="text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">What to say to your borrower:</div>
                      <p className="text-xs text-slate-300 italic leading-relaxed">
                        "Market conditions right now are actually favorable — Treasury yields are trending down and there are signs inflation is cooling. If you have flexibility in your timeline, floating a few more days could get you a lower rate. That said, this is never a guarantee, so we'll monitor it closely together."
                      </p>
                    </div>
                  </div>

                  <div className="bg-amber-950/30 border border-amber-700/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Eye className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-bold text-amber-400">MONITOR</span>
                      <span className="text-xs text-slate-500 ml-auto">Score between −20 and +20</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      Signals are mixed. No clear direction. This is the most common state — markets are uncertain and it's better to watch a few more days before committing.
                    </p>
                    <div className="bg-slate-900/60 rounded-lg p-3">
                      <div className="text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">What to say to your borrower:</div>
                      <p className="text-xs text-slate-300 italic leading-relaxed">
                        "The market is sending mixed signals right now — some factors point up, some point down. I don't have a strong conviction either way, so rather than guess, let's keep an eye on it. I'll reach out if something changes that makes locking or floating clearly the better move."
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800/50 border border-slate-700/40 rounded-xl p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-yellow-400 mb-1">Always add this disclaimer</div>
                      <p className="text-xs text-slate-400 italic leading-relaxed">
                        "This is based on current market data and economic indicators — it's educational context, not a rate guarantee. Rates can move unexpectedly based on breaking news, Fed announcements, or global events."
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Daily Workflow */}
            {activeTab === 'workflow' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-400 leading-relaxed">
                  Here's the recommended routine for using MortgageIQ as a loan officer:
                </p>

                {[
                  {
                    step: '1',
                    time: 'Every morning',
                    icon: <Zap className="w-4 h-4 text-yellow-400" />,
                    bg: 'bg-yellow-950/20 border-yellow-700/20',
                    title: 'Check the Direction Card & Score',
                    detail: 'Open the dashboard and look at the big rate direction card first. Has the direction or score changed from yesterday? If you were advising borrowers to float and the score just flipped to LOCK, that\'s an actionable moment to reach out today.',
                  },
                  {
                    step: '2',
                    time: 'Daily',
                    icon: <BarChart2 className="w-4 h-4 text-blue-400" />,
                    bg: 'bg-blue-950/20 border-blue-700/20',
                    title: 'Scan the 10-Year Treasury Chart',
                    detail: 'Look at the 30-day view of the 10yr yield. Is it trending up, down, or sideways? A sustained move of 15+ basis points in either direction over 2 weeks almost always means mortgage rates follow. This one chart gives you more insight than most market reports.',
                  },
                  {
                    step: '3',
                    time: 'Daily',
                    icon: <Activity className="w-4 h-4 text-orange-400" />,
                    bg: 'bg-orange-950/20 border-orange-700/20',
                    title: 'Read the News Impact Panel',
                    detail: 'Scroll to the news section. Did a Fed official speak yesterday? Was there a jobs report? Any geopolitical event? High-impact news items (marked red or orange) are the reason rates move unexpectedly — knowing about them helps you explain volatility to borrowers instead of being caught off guard.',
                  },
                  {
                    step: '4',
                    time: 'Before client calls',
                    icon: <Users className="w-4 h-4 text-purple-400" />,
                    bg: 'bg-purple-950/20 border-purple-700/20',
                    title: 'Copy the Talking Points',
                    detail: 'The Talking Points panel generates ready-to-use language based on today\'s market data. Copy these before jumping on a call or sending a rate update email. Toggle between "For Borrowers" and "For Realtors" depending on who you\'re talking to.',
                  },
                  {
                    step: '5',
                    time: 'Per borrower',
                    icon: <Target className="w-4 h-4 text-emerald-400" />,
                    bg: 'bg-emerald-950/20 border-emerald-700/20',
                    title: 'Run a Scenario for Specific Borrowers',
                    detail: 'Use the Scenarios page to enter a borrower\'s loan amount, credit score, loan type, and timeline. The tool generates a personalized market explanation written specifically for their situation — you can read it directly to them or paste it into an email.',
                  },
                  {
                    step: '6',
                    time: 'Before key dates',
                    icon: <AlertCircle className="w-4 h-4 text-cyan-400" />,
                    bg: 'bg-cyan-950/20 border-cyan-700/20',
                    title: 'Check the Economic Calendar',
                    detail: 'The Upcoming Events panel shows the next CPI release, FOMC meeting, and jobs report. These are the three highest-impact dates for mortgage rates every month. Flag borrowers who are floating and remind them to make a lock/float decision before these dates — markets can move significantly the day of.',
                  },
                ].map((s) => (
                  <div key={s.step} className={cn('rounded-xl p-4 border flex gap-4', s.bg)}>
                    <div className="shrink-0 w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-400">
                      {s.step}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        {s.icon}
                        <span className="text-sm font-semibold text-white">{s.title}</span>
                        <span className="text-xs text-slate-500 ml-auto">{s.time}</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{s.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tab: What It Can't Predict */}
            {activeTab === 'limits' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-400 leading-relaxed">
                  This tool is powerful for identifying <span className="text-slate-300">trend direction over days to weeks</span>. But it has real limits you should know — and communicate to borrowers.
                </p>

                <div className="space-y-3">
                  {[
                    {
                      title: 'Black swan / geopolitical events',
                      detail: 'A war, banking crisis, or major geopolitical shock can move rates 25–50 basis points overnight. No model sees these coming. When they happen, disregard the score and wait for markets to stabilize before advising.',
                    },
                    {
                      title: 'Fed emergency decisions',
                      detail: 'The Fed can call an emergency meeting outside the regular 8-per-year schedule. This has happened during COVID and the 2008 crisis. These moves are impossible to anticipate.',
                    },
                    {
                      title: 'Single-day intraday swings',
                      detail: 'The score reflects multi-day and multi-week trends, not what rates will do at 2pm today. Lenders sometimes reprice their rate sheets intraday — those moves happen faster than any model can track.',
                    },
                    {
                      title: 'Lender-specific pricing changes',
                      detail: 'Individual lenders sometimes adjust their margin or overlay (due to capacity, risk appetite, or credit events) independent of the broader market. A lender raising rates by 0.125% has nothing to do with the macro indicators tracked here.',
                    },
                    {
                      title: 'Tomorrow\'s exact rate',
                      detail: 'The tool tells you direction and probability — not a specific number. "Rates are likely to increase" means the balance of evidence points that way, not that rates will definitely be higher tomorrow by a specific amount.',
                    },
                  ].map((item, i) => (
                    <div key={i} className="bg-slate-800/40 border border-slate-700/40 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                        <div>
                          <div className="text-sm font-semibold text-white mb-1">{item.title}</div>
                          <p className="text-xs text-slate-400 leading-relaxed">{item.detail}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-950/30 border border-blue-700/30 rounded-xl p-4">
                  <div className="text-xs font-semibold text-blue-400 mb-2 uppercase tracking-wide">Best practice framing</div>
                  <p className="text-xs text-slate-300 italic leading-relaxed">
                    "I use a market analysis tool that tracks Treasury yields, inflation, and Fed policy to give me a directional read on where rates are heading. Right now it's showing [X]. That's based on the data available today — markets can always surprise us, which is why I monitor this daily and will keep you updated."
                  </p>
                </div>
              </div>
            )}

          </div>
        </CardContent>
      )}
    </Card>
  );
}
