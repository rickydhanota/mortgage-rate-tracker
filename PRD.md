# MortgageIQ — Product Requirements Document

**Version:** 1.0  
**Date:** May 2026  
**Status:** MVP Complete  
**Target Audience:** Mortgage Loan Officers, Brokers, Real Estate Agents

---

## 1. Executive Summary

MortgageIQ is a professional-grade mortgage rate intelligence platform designed for mortgage loan officers, brokers, and real estate professionals. It aggregates real-time macroeconomic data — Treasury yields, MBS prices, inflation readings, employment data, and Fed communications — and synthesizes them into a single, actionable composite score that tells loan officers whether rates are trending up, down, or sideways.

The platform generates:
- A daily lock/float recommendation with confidence level
- Plain-English talking points for client conversations
- Personalized borrower scenario analysis
- Upcoming economic event calendar with expected market impact

MortgageIQ removes the complexity of bond market analysis from the loan officer's plate, giving them institutional-grade insight in a consumer-grade interface.

---

## 2. Target Users

### Primary: Mortgage Loan Officers (MLOs)
- Need to advise clients on whether to lock or float rates
- Typically lack time to monitor 10+ data feeds daily
- Want concise, professional language they can relay to clients
- Work under compliance constraints — cannot make promises about rates

### Secondary: Mortgage Brokers
- Manage multiple loan officers and client pipelines
- Need a shared view of market conditions for consistent messaging
- May want white-label or team-based reporting features

### Tertiary: Real Estate Agents
- Want to understand rate environment to advise buyer clients on timing
- Need simple, non-jargon summaries of rate trends

---

## 3. Core Objectives

1. **Clarity**: Distill complex bond market data into a single directional signal
2. **Speed**: Deliver the daily rate assessment within seconds of opening the app
3. **Compliance**: Frame all insights as educational market context, not rate guarantees
4. **Client Enablement**: Generate ready-to-use talking points that loan officers can use immediately
5. **Personalization**: Allow scenario-based analysis tailored to individual borrower profiles

---

## 4. Feature List

### MVP Features (v1.0 — Complete)

| Feature | Description |
|---------|-------------|
| Rate Direction Dashboard | Hero card showing current 30yr rate, direction (INCREASING/DECREASING/STABLE), confidence, and Lock/Float recommendation |
| Composite Score Engine | Weighted scoring across 5 factors: Treasury yields, MBS prices, inflation, Fed stance, employment |
| Rate Trend Charts | 7D/30D/90D line charts for 30yr, 15yr, and ARM rates |
| Treasury Yield Charts | 10yr, 2yr, 30yr yields with inversion spread display |
| MBS Price Chart | MBS price trend with explanation of rate correlation |
| Inflation Dashboard | CPI, Core CPI, and PCE trends with 2% Fed target reference |
| Stock Market & VIX | S&P 500 and VIX with bond market relationship note |
| News Impact Panel | Expandable news feed with directional impact labels |
| Lock/Float Indicator | Visual 3-state selector with risk meter |
| Talking Points Generator | Copy-ready bullet points for borrowers and realtors |
| Upcoming Events Calendar | Fed meetings, CPI releases, jobs reports with impact ratings |
| Confidence Gauge | Signal agreement breakdown across all 5 scoring factors |
| Borrower Explanation | Auto-generated plain-English summary for client conversations |
| Scenario Analyzer | Input loan amount, credit score, timeline → personalized recommendation |
| Alerts System | Configurable threshold alerts with history |
| Weekly Reports | Archive of weekly rate summaries with export functionality |

### Advanced Features (v2.0 Roadmap)

| Feature | Priority | Description |
|---------|----------|-------------|
| Real API Integration | HIGH | Connect to Freddie Mac PMMS, FRED, BLS, Alpha Vantage |
| User Authentication | HIGH | Multi-user team accounts with role-based access |
| CRM Integration | HIGH | Sync with Salesforce, Encompass, or Velocify |
| Push Notifications | HIGH | Mobile alerts when rate thresholds are crossed |
| AI Rate Commentary | MEDIUM | GPT-4 powered narrative market analysis |
| White-Label Reports | MEDIUM | Branded PDF reports for loan officer's borrowers |
| Rate Lock Tracker | MEDIUM | Track active locks, expiration dates, float-down options |
| Pipeline Integration | MEDIUM | Connect to LOS (Loan Origination System) for per-borrower tracking |
| Lender Rate Comparison | LOW | Aggregated rate sheets from multiple lenders |
| Refinance Calculator | LOW | Break-even analysis for existing borrowers |

---

## 5. Data Sources & APIs

### Real API Integration Plan

| Data Point | Source | API | Update Frequency |
|-----------|--------|-----|-----------------|
| 30yr/15yr Fixed Rates | Freddie Mac | Freddie Mac PMMS API | Weekly (Thursday) |
| 10yr Treasury Yield | US Treasury / FRED | FRED API (DGS10) | Daily |
| 2yr Treasury Yield | US Treasury / FRED | FRED API (DGS2) | Daily |
| MBS Prices | Bloomberg/ICE | ICE Data Services or Alpha Vantage | Real-time / Delayed |
| CPI / Core CPI | Bureau of Labor Statistics | BLS Public Data API (CUUR0000SA0) | Monthly |
| PCE Inflation | Bureau of Economic Analysis | BEA API (T20806) | Monthly |
| Non-Farm Payrolls | Bureau of Labor Statistics | BLS Public Data API (CES0000000001) | Monthly |
| Fed Funds Rate | Federal Reserve / FRED | FRED API (FEDFUNDS) | Per meeting |
| S&P 500 | Alpha Vantage / Polygon | TIME_SERIES_DAILY | Daily |
| VIX | CBOE / Alpha Vantage | Volatility Index | Real-time |
| FOMC Statements | Federal Reserve | Fed.gov press releases | Per meeting |
| Mortgage News | CFPB / CFPB API | CFPB Mortgage News | Daily |

### API Credentials Required (Production)
- **FRED API Key**: Free from St. Louis Fed (fred.stlouisfed.org/docs/api/)
- **BLS API Key**: Free from Bureau of Labor Statistics
- **Alpha Vantage API Key**: Free tier (5 calls/min, 500/day) or paid
- **BEA API Key**: Free from Bureau of Economic Analysis

---

## 6. Database Schema (PostgreSQL)

```sql
-- Core rate snapshots (from Freddie Mac PMMS)
CREATE TABLE rate_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  rate_30yr DECIMAL(5,3) NOT NULL,
  rate_15yr DECIMAL(5,3) NOT NULL,
  rate_5arm DECIMAL(5,3),
  rate_7arm DECIMAL(5,3),
  week_over_week DECIMAL(5,3),
  source VARCHAR(100) DEFAULT 'freddie_mac',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Treasury yield data (from FRED)
CREATE TABLE treasury_yields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  yield_10yr DECIMAL(5,3),
  yield_2yr DECIMAL(5,3),
  yield_30yr DECIMAL(5,3),
  spread_10_2 DECIMAL(5,3) GENERATED ALWAYS AS (yield_10yr - yield_2yr) STORED,
  source VARCHAR(100) DEFAULT 'fred',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Mortgage-Backed Securities pricing
CREATE TABLE mbs_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  price DECIMAL(7,4),
  price_change DECIMAL(6,4),
  price_change_pct DECIMAL(6,4),
  coupon VARCHAR(10),
  source VARCHAR(100) DEFAULT 'ice_data',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Economic indicators (CPI, PCE, NFP, etc.)
CREATE TABLE economic_indicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  release_date DATE NOT NULL,
  indicator_name VARCHAR(100) NOT NULL,
  actual_value DECIMAL(12,4),
  forecast_value DECIMAL(12,4),
  previous_value DECIMAL(12,4),
  unit VARCHAR(50),
  impact_direction VARCHAR(20) CHECK (impact_direction IN ('BULLISH_RATES', 'BEARISH_RATES', 'NEUTRAL')),
  weight DECIMAL(4,3),
  source VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- News events and Fed communications
CREATE TABLE news_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_date DATE NOT NULL,
  headline TEXT NOT NULL,
  source VARCHAR(200),
  impact_level VARCHAR(10) CHECK (impact_level IN ('HIGH', 'MEDIUM', 'LOW')),
  rate_direction VARCHAR(10) CHECK (rate_direction IN ('UP', 'DOWN', 'NEUTRAL')),
  summary TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Computed trend scores (cached daily)
CREATE TABLE rate_trend_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  score_date DATE NOT NULL UNIQUE,
  composite_score INTEGER NOT NULL CHECK (composite_score BETWEEN -100 AND 100),
  direction VARCHAR(20) NOT NULL,
  confidence VARCHAR(10) NOT NULL,
  action_suggestion VARCHAR(10) NOT NULL,
  component_scores JSONB,   -- array of ScoreComponent objects
  explanation TEXT,
  borrower_explanation TEXT,
  talking_points JSONB,     -- array of strings
  calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User-saved borrower scenarios
CREATE TABLE user_scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  borrower_name VARCHAR(200),
  loan_amount DECIMAL(12,2) NOT NULL,
  property_value DECIMAL(12,2) NOT NULL,
  credit_score INTEGER NOT NULL,
  loan_type VARCHAR(20) NOT NULL,
  loan_purpose VARCHAR(20) NOT NULL,
  closing_timeline VARCHAR(20) NOT NULL,
  generated_rate DECIMAL(5,3),
  recommendation VARCHAR(10),
  analysis_json JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rate alerts configuration
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  alert_type VARCHAR(30) NOT NULL CHECK (alert_type IN ('RATE_CHANGE', 'SCORE_THRESHOLD', 'NEWS_EVENT')),
  threshold_value DECIMAL(8,4),
  threshold_direction VARCHAR(10) CHECK (threshold_direction IN ('ABOVE', 'BELOW')),
  is_enabled BOOLEAN DEFAULT TRUE,
  last_triggered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Alert delivery log
CREATE TABLE alert_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID NOT NULL REFERENCES alerts(id),
  triggered_at TIMESTAMPTZ DEFAULT NOW(),
  message TEXT NOT NULL,
  delivery_channel VARCHAR(20) DEFAULT 'in_app',  -- 'in_app', 'email', 'sms'
  delivered_at TIMESTAMPTZ
);

-- User accounts (SaaS)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255),
  company VARCHAR(255),
  nmls_number VARCHAR(50),   -- NMLS ID for licensed loan officers
  role VARCHAR(20) DEFAULT 'loan_officer',
  plan VARCHAR(20) DEFAULT 'free',  -- 'free', 'pro', 'team', 'enterprise'
  plan_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_rate_snapshots_date ON rate_snapshots(date DESC);
CREATE INDEX idx_treasury_yields_date ON treasury_yields(date DESC);
CREATE INDEX idx_economic_indicators_date ON economic_indicators(release_date DESC);
CREATE INDEX idx_news_events_date ON news_events(event_date DESC);
CREATE INDEX idx_rate_trend_scores_date ON rate_trend_scores(score_date DESC);
CREATE INDEX idx_user_scenarios_user ON user_scenarios(user_id, created_at DESC);
CREATE INDEX idx_alerts_user ON alerts(user_id);
```

---

## 7. Rate Trend Scoring Logic

The composite score runs from **-100** (strong downward pressure on rates) to **+100** (strong upward pressure), using a weighted multi-factor model:

### Scoring Factors and Weights

| Factor | Weight | Signal | Score Logic |
|--------|--------|--------|------------|
| 10-Year Treasury Yield Trend | 30% | Rising = upward pressure | +2: rising >15bps; +1: rising 7-15bps; 0: flat; -1: falling 7-15bps; -2: falling >15bps |
| MBS Price Trend | 25% | Falling = upward pressure | Inverse of price change over 3 weeks |
| Inflation (CPI/PCE) | 20% | Hot inflation = upward | +2: CPI >3.5%; +1: 2.75-3.5%; 0: 2.25-2.75%; -1: 2-2.25%; -2: <2% |
| Fed Policy Stance | 15% | Hawkish = upward | +2: hiking bias; +1: neutral/hawkish; 0: neutral; -1: neutral/dovish; -2: cutting bias |
| Employment | 10% | Strong jobs = upward | Based on NFP vs forecast and unemployment trend |

### Direction Thresholds

| Composite Score | Direction | Confidence | Default Action |
|----------------|-----------|-----------|----------------|
| -100 to -30 | DECREASING | HIGH → FLOAT | |
| -30 to -10 | DECREASING | MEDIUM | MONITOR / FLOAT |
| -10 to +10 | STABLE | ANY | MONITOR |
| +10 to +30 | INCREASING | MEDIUM | MONITOR / LOCK |
| +30 to +100 | INCREASING | HIGH | LOCK |

### Confidence Determination
- **HIGH**: Score magnitude ≥40 AND all factor signals agree directionally
- **MEDIUM**: Score magnitude ≥20, OR most but not all factors agree
- **LOW**: Score magnitude <20 or significant disagreement among factors

---

## 8. Dashboard Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  SIDEBAR          │              MAIN CONTENT AREA              │
│  ─────────────    │  ─────────────────────────────────────────  │
│  MortgageIQ logo  │  Header: "Market Dashboard"                 │
│                   │                                             │
│  Dashboard        │  [RATE DIRECTION CARD] [SCORE CARD]         │
│  Rate Charts      │  "RATES DECREASING"    Composite: -42       │
│  Scenarios        │  6.62%                 ████░░░░ breakdown   │
│  Reports          │  -0.02% today          by factor            │
│  Alerts           │                                             │
│  Settings         │  [LOCK/FLOAT] [CONFIDENCE] [EVENTS]         │
│                   │                                             │
│  ─────────────    │  [TREND CHART ──────────] [TREASURY]        │
│  30yr: 6.62%      │  7D / 30D / 90D tabs    10yr/2yr/30yr       │
│  DECREASING       │                                             │
│  FLOAT NOW        │  [MBS CHART] [INFLATION] [STOCKS/VIX]       │
│                   │                                             │
│  Updated 9:45 AM  │  [BORROWER EXPLANATION — full width]        │
│                   │                                             │
│                   │  [TALKING POINTS ────────] [NEWS FEED]      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. User Flows

### Flow 1: Daily Rate Check (Primary)
1. Loan officer opens MortgageIQ at 8am
2. Immediately sees RATE DIRECTION card (DECREASING / 6.62% / FLOAT)
3. Reviews composite score breakdown
4. Reads today's talking points
5. Uses talking points in client calls

### Flow 2: Client Scenario Analysis
1. Loan officer receives new client inquiry
2. Navigates to Scenarios page
3. Enters: $450K loan, $550K property, 740 credit, 30yr fixed, 60-day timeline
4. Clicks "Generate Analysis"
5. Gets: personalized rate, monthly payment, lock/float recommendation, client explanation
6. Copies explanation text to use in email to borrower

### Flow 3: Rate Alert Trigger
1. Loan officer sets alert: "Notify me if rate drops ≥ 0.125% in one day"
2. CPI data releases below expectations
3. Alert fires, loan officer sees notification
4. Loan officer immediately contacts pipeline borrowers to lock

### Flow 4: Weekly Report Generation
1. Every Friday, loan officer visits Reports page
2. Reviews weekly summary auto-generated by system
3. Clicks "Export PDF"
4. Sends branded PDF to realtor partners as market update

---

## 10. MVP vs Advanced Roadmap

### Phase 1 — MVP (Months 1-3) ✅ Complete
- Core dashboard with mock data
- Scoring engine
- Charts (5 types)
- Talking points generator
- Scenario analyzer
- Alerts UI
- Reports page

### Phase 2 — Real Data (Months 4-6)
- Connect FRED API (Treasury, inflation)
- Connect BLS API (employment data)
- Connect Freddie Mac PMMS (weekly mortgage rates)
- Daily scheduled data refresh (cron jobs)
- PostgreSQL database with data persistence

### Phase 3 — User Platform (Months 7-9)
- User authentication (NextAuth.js or Clerk)
- Multi-user accounts with team plans
- Saved scenarios per user
- Email alert delivery
- White-label PDF reports with user's branding

### Phase 4 — Advanced Features (Months 10-12)
- LOS/CRM integrations (Salesforce, Encompass)
- AI-powered market commentary (Claude API)
- Mobile app (React Native)
- Lender rate comparison module
- Refi break-even calculator

---

## 11. SaaS Business Model

### Pricing Tiers

| Plan | Price | Users | Features |
|------|-------|-------|---------|
| Free | $0/mo | 1 | Dashboard, basic charts, daily score |
| Pro | $49/mo | 1 | All features, scenarios, alerts, PDF reports |
| Team | $149/mo | 5 | Pro + team dashboard, shared alerts |
| Enterprise | $499/mo | Unlimited | Custom branding, CRM integration, API access |

### Revenue Projections
- Target: 1,000 Pro subscribers within 12 months = $588K ARR
- Total addressable market: ~300,000 licensed MLOs in the US
- Penetration target: 0.5% of market in Year 1

---

## 12. Compliance & Disclaimers

All rate predictions and lock/float recommendations must be accompanied by appropriate disclaimers. The following language should appear throughout the application:

> **Disclaimer:** MortgageIQ provides market analysis and educational commentary for licensed mortgage professionals. All rate trend scores, directional indicators, and lock/float recommendations are based on historical data, publicly available economic indicators, and algorithmic models. They do not constitute financial advice, a guarantee of future rates, or a commitment to lend. Actual mortgage rates are subject to lender approval, credit qualification, and prevailing market conditions at the time of application. Always verify current rates with your lender's rate sheet. MortgageIQ is not a mortgage lender and does not originate or service mortgage loans.

### Key Compliance Principles
1. Never represent the score as a "prediction" — use "indicator" or "signal"
2. Always note that actual rates require lender verification
3. Do not display competitor rates without explicit data licensing agreements
4. Ensure FCRA compliance when incorporating credit-related analysis
5. Maintain RESPA compliance — the platform is an educational tool, not a referral arrangement
6. NMLS: While MortgageIQ is not a lender, recommend loan officers disclose their NMLS number when sharing the tool externally

---

## 13. Development Roadmap (12 Months)

### Q2 2026 (April–June) — Foundation
- [x] Project initialization and tech stack
- [x] Mock data architecture
- [x] Composite scoring engine
- [x] Core dashboard components
- [x] Scenario analyzer
- [x] Alerts and reports pages
- [ ] Deploy to Vercel (preview environment)
- [ ] Early beta user testing (10 loan officers)

### Q3 2026 (July–September) — Real Data
- [ ] FRED API integration
- [ ] BLS API integration
- [ ] Freddie Mac PMMS integration
- [ ] PostgreSQL database setup (Supabase or Railway)
- [ ] Daily data refresh pipeline
- [ ] User authentication (Clerk)
- [ ] Email alerts (Resend.com)

### Q4 2026 (October–December) — SaaS Launch
- [ ] Stripe subscription integration
- [ ] Pro/Team plan gating
- [ ] White-label PDF reports
- [ ] Marketing site (mortgageiq.com)
- [ ] Public launch with waitlist

### Q1 2027 (January–March) — Growth
- [ ] CRM integrations (Salesforce, Encompass)
- [ ] AI narrative commentary (Claude API)
- [ ] Mobile PWA
- [ ] Referral program for loan officers
- [ ] Realtor partner portal

---

## 14. Technical Architecture

### Frontend
- **Framework**: Next.js 14+ (App Router) with TypeScript
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date handling**: date-fns
- **UI Components**: Custom shadcn/ui-inspired components
- **State Management**: React useState/useContext (upgrade to Zustand for complex state)

### Backend (Phase 2+)
- **API Routes**: Next.js App Router API routes
- **Database**: PostgreSQL via Supabase
- **ORM**: Prisma
- **Authentication**: Clerk or NextAuth.js
- **Scheduled Jobs**: Vercel Cron Jobs or Upstash QStash
- **Email**: Resend.com
- **Payments**: Stripe

### Data Pipeline
```
External APIs → Next.js API Routes → PostgreSQL → Client Dashboard
FRED / BLS / Freddie Mac → /api/refresh → rate_snapshots table → SWR hooks
```

### Infrastructure
- **Hosting**: Vercel (serverless)
- **Database**: Supabase (managed PostgreSQL)
- **CDN**: Vercel Edge Network
- **Monitoring**: Vercel Analytics + Sentry
- **CI/CD**: GitHub Actions → Vercel auto-deploy

---

*MortgageIQ PRD v1.0 — May 2026. All market data in MVP is simulated for demonstration purposes.*
