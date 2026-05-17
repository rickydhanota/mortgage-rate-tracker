'use client';

import Header from '@/components/layout/Header';
import { Bell, RefreshCw, Shield, Database, Key, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const sections = [
  {
    icon: Bell,
    title: 'Alert Thresholds',
    description: 'Set the basis point movement that triggers a rate alert.',
    fields: [
      { label: 'Rate movement alert (bps)', value: '12.5', type: 'number' },
      { label: '10yr Treasury movement alert (bps)', value: '10', type: 'number' },
    ],
  },
  {
    icon: RefreshCw,
    title: 'Data Refresh',
    description: 'Configure how frequently live data is fetched.',
    fields: [
      { label: 'Market summary cache (minutes)', value: '30', type: 'number' },
      { label: 'Treasury yield cache (minutes)', value: '60', type: 'number' },
    ],
  },
  {
    icon: Key,
    title: 'API Keys',
    description: 'Manage connections to data providers.',
    fields: [
      { label: 'FRED API Key', value: '••••••••••••••••••••••••', type: 'password' },
      { label: 'Alpha Vantage API Key', value: '••••••••••••••••', type: 'password' },
    ],
  },
  {
    icon: Globe,
    title: 'Display Preferences',
    description: 'Customize how data is presented on the dashboard.',
    fields: [
      { label: 'Default chart range', value: '30D', type: 'text' },
      { label: 'Rate decimal places', value: '2', type: 'number' },
    ],
  },
  {
    icon: Shield,
    title: 'Compliance & Disclaimers',
    description: 'Disclaimer text appended to exported reports.',
    fields: [
      {
        label: 'Report disclaimer',
        value: 'This report is for educational purposes only and does not constitute financial advice. Mortgage rates are subject to change based on market conditions. All rate indications are based on market data and scoring models — not a guarantee of any specific rate.',
        type: 'textarea',
      },
    ],
  },
  {
    icon: Database,
    title: 'Data Sources',
    description: 'Active data connections and their status.',
    fields: [
      { label: 'FRED API (Treasury, CPI, Employment)', value: 'Connected ✓', type: 'readonly' },
      { label: 'Alpha Vantage (Stocks)', value: 'Connected ✓', type: 'readonly' },
      { label: 'MongoDB Atlas (Cache & History)', value: 'Connected ✓', type: 'readonly' },
    ],
  },
];

export default function SettingsPage() {
  return (
    <>
      <Header title="Settings" subtitle="Configure data sources, alerts, and display preferences" />
      <div className="p-4 lg:p-6 space-y-4 max-w-3xl">
        {sections.map(({ icon: Icon, title, description, fields }) => (
          <Card key={title} className="bg-slate-900 border-slate-800">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-slate-800 rounded-lg p-2">
                  <Icon className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{title}</div>
                  <div className="text-xs text-slate-500">{description}</div>
                </div>
              </div>
              <div className="space-y-3">
                {fields.map((field) => (
                  <div key={field.label}>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">
                      {field.label}
                    </label>
                    {field.type === 'textarea' ? (
                      <textarea
                        defaultValue={field.value}
                        rows={3}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                      />
                    ) : field.type === 'readonly' ? (
                      <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-emerald-400 font-mono">
                        {field.value}
                      </div>
                    ) : (
                      <input
                        type={field.type}
                        defaultValue={field.value}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}

        <div className="flex justify-end pb-6">
          <button className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors">
            Save Settings
          </button>
        </div>
      </div>
    </>
  );
}
