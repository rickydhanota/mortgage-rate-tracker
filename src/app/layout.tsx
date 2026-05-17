import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';

export const metadata: Metadata = {
  title: 'MortgageIQ — Rate Intelligence for Loan Officers',
  description:
    'Professional mortgage rate trend tracker with AI-powered lock/float recommendations, market scoring, and borrower talking points.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-slate-950 text-slate-100 antialiased">
        <div className="flex h-full min-h-screen">
          <Sidebar />
          <main className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
            {children}
          </main>
        </div>
        <MobileNav />
      </body>
    </html>
  );
}
