import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { getMarketSummary, getDashboardInsights } from '../services/api';
import {
  IconArrowRight,
  IconSpark,
  IconTarget,
  IconTrendingUp,
  IconShieldCheck,
  IconLayers,
  IconActivity,
} from '../components/Icons';

const PLATFORM_HIGHLIGHTS = [
  { value: '66,368', label: 'Real Startup Benchmarks', sub: 'Historical funding & outcomes' },
  { value: '7 Checks', label: 'Idea Strength Factors', sub: 'Clarity, demand, timing & moat' },
  { value: '14 Leaders', label: 'Tracked Market Stocks', sub: 'Real industry health scores' },
  { value: '25+ Sectors', label: 'Global Industry Coverage', sub: 'Automatic industry matching' },
  { value: 'AI Advisor', label: 'Personal Strategy Chat', sub: 'Strengths, risks & action plan' },
];

const WORKFLOW_STEPS = [
  {
    step: 'Step 01',
    icon: <IconSpark size={18} />,
    title: 'Describe Your Idea',
    detail: 'Write a short summary of your business idea, who it helps, and how you plan to earn revenue.',
    to: '/submit',
    cta: 'Validate Your Idea',
  },
  {
    step: 'Step 02',
    icon: <IconTarget size={18} />,
    title: 'Get a 7-Point Score',
    detail: 'See clear ratings across market demand, uniqueness, clarity, execution readiness, and industry timing.',
    to: '/analysis',
    cta: 'View Sample Report',
  },
  {
    step: 'Step 03',
    icon: <IconLayers size={18} />,
    title: 'Compare 66,000+ Startups',
    detail: 'Discover typical funding ranges, real success stories, and common pitfalls in your industry.',
    to: '/comparables',
    cta: 'See Similar Startups',
  },
  {
    step: 'Step 04',
    icon: <IconShieldCheck size={18} />,
    title: 'Verify & Chat With AI',
    detail: 'Review a reality check on your numbers and ask your AI Advisor for pitch or launch strategies.',
    to: '/copilot',
    cta: 'Ask AI Advisor',
  },
];

const FALLBACK_MARKET = {
  overall_health: 72.5,
  total_tickers: 14,
  total_tracked_sectors: 8,
  total_global_sectors: 26,
  sectors: {
    'AI/ML': { avg_recent_growth: 185.3, health_score: 89.2, avg_volatility: 42.1, tickers: ['NVDA'] },
    'E-Commerce': { avg_recent_growth: 45.2, health_score: 78.5, avg_volatility: 35.7, tickers: ['AMZN'] },
    FinTech: { avg_recent_growth: 28.4, health_score: 74.1, avg_volatility: 25.3, tickers: ['MA', 'V'] },
    SaaS: { avg_recent_growth: 15.8, health_score: 65.3, avg_volatility: 31.2, tickers: ['CRM', 'AKAM'] },
    Logistics: { avg_recent_growth: 8.7, health_score: 58.4, avg_volatility: 22.8, tickers: ['FDX', 'UPS'] },
    Media: { avg_recent_growth: -12.5, health_score: 42.8, avg_volatility: 38.9, tickers: ['NFLX', 'SONY', 'PARA', 'WBD'] },
  },
  global_sectors: [
    { name: 'AI & Automation' }, { name: 'Software (SaaS)' }, { name: 'FinTech' }, { name: 'HealthTech' },
    { name: 'Cybersecurity' }, { name: 'EdTech' }, { name: 'Clean Energy' }, { name: 'FoodTech' },
    { name: 'E-Commerce' }, { name: 'Real Estate Tech' }, { name: 'BioTech' }, { name: 'Logistics' },
  ],
};

function MarketPulse({ marketData, loading }) {
  if (loading) {
    return (
      <div className="market-pulse-loading" role="status">
        <div className="pulse-dot" />
        <span>Loading industry market trends...</span>
      </div>
    );
  }

  const sectors = marketData?.sectors || {};
  const sectorEntries = Object.entries(sectors).sort((a, b) => b[1].health_score - a[1].health_score);

  return (
    <div className="market-pulse-grid">
      <div className="market-health-card">
        <div className="health-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <linearGradient id="healthGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="url(#healthGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={314}
              strokeDashoffset={314 - (314 * (marketData?.overall_health || 0)) / 100}
              style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1s ease' }}
            />
          </svg>
          <div className="health-value tabular-nums">{marketData?.overall_health ?? 0}</div>
        </div>
        <div className="health-label">Overall Market Health</div>
        <div className="health-sub tabular-nums">
          {marketData?.total_tickers || 14} industry leaders · {marketData?.total_tracked_sectors || sectorEntries.length} sectors
        </div>
        <Link to="/insights" className="btn btn-secondary" style={{ marginTop: '1rem', padding: '0.5rem 1rem', fontSize: '0.82rem' }}>
          Explore Market Trends
        </Link>
      </div>

      <div className="sector-bars">
        {sectorEntries.map(([name, data]) => (
          <div key={name} className="sector-bar-item">
            <div className="sector-bar-header">
              <span className="sector-name">{name}</span>
              <span className={`sector-growth tabular-nums ${data.avg_recent_growth >= 0 ? 'positive' : 'negative'}`}>
                {data.avg_recent_growth >= 0 ? '+' : '-'}{Math.abs(data.avg_recent_growth || 0).toFixed(1)}%
              </span>
            </div>
            <div className="sector-bar-track">
              <div
                className="sector-bar-fill"
                style={{
                  width: `${Math.max(4, Math.min(100, data.health_score || 0))}%`,
                  background:
                    data.health_score > 70
                      ? 'linear-gradient(90deg, #10b981, #06b6d4)'
                      : data.health_score > 50
                        ? 'linear-gradient(90deg, #f59e0b, #3b82f6)'
                        : 'linear-gradient(90deg, #f43f5e, #f59e0b)',
                }}
              />
            </div>
            <div className="sector-bar-meta tabular-nums">
              <span>Tracked Companies: {data.tickers?.join(', ')}</span>
              <span>Health Score: {data.health_score}/100</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Landing() {
  const navigate = useNavigate();
  const [quickIdea, setQuickIdea] = useState('');
  const [marketData, setMarketData] = useState(null);
  const [portfolioStats, setPortfolioStats] = useState(null);
  const [loadingMarket, setLoadingMarket] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([getMarketSummary(), getDashboardInsights()]).then(([mktRes, dashRes]) => {
      if (!active) return;
      if (mktRes.status === 'fulfilled' && mktRes.value?.data?.sectors) {
        setMarketData(mktRes.value.data);
      } else {
        setMarketData(FALLBACK_MARKET);
      }
      if (dashRes.status === 'fulfilled' && dashRes.value?.data) {
        setPortfolioStats(dashRes.value.data);
      }
      setLoadingMarket(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleQuickLaunch = (e) => {
    e.preventDefault();
    navigate('/submit', { state: { prefillIdea: quickIdea.trim() } });
  };

  const globalSectors = marketData?.global_sectors || FALLBACK_MARKET.global_sectors;

  return (
    <div className="landing-page">
      {/* ── Hero Section ── */}
      <section className="hero-section">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <span className="hero-badge">
            <IconSpark size={14} />
            <span>IdeaScope · Startup Idea Validator &amp; Market Guide</span>
          </span>

          <h1 className="hero-title">
            Turn Your Startup Idea Into{' '}
            <span className="gradient-text">Clear, Data-Backed Decisions</span>
          </h1>

          <p className="hero-subtitle">
            Find out how strong your business concept is before you build. IdeaScope checks your idea across{' '}
            <strong>7 key business factors</strong>, compares it with <strong>66,000+ real startups</strong>, tracks{' '}
            <strong>real industry market health</strong>, and gives you a step-by-step launch plan.
          </p>

          <form onSubmit={handleQuickLaunch} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            <label htmlFor="landing-quick-idea" className="visually-hidden">
              Describe your startup idea
            </label>
            <input
              id="landing-quick-idea"
              type="text"
              className="input"
              value={quickIdea}
              onChange={(e) => setQuickIdea(e.target.value)}
              placeholder="e.g. A subscription fitness coaching app for busy parents..."
              style={{ flex: '1 1 280px', minHeight: '48px' }}
            />
            <button type="submit" className="btn btn-primary" style={{ minHeight: '48px', whiteSpace: 'nowrap' }}>
              <span>Check My Idea</span>
              <IconArrowRight size={16} />
            </button>
          </form>

          <div className="hero-ctas" style={{ marginBottom: 0 }}>
            <Link to="/dashboard" className="btn btn-secondary">
              Open Portfolio Dashboard
            </Link>
            <Link to="/analysis" className="btn btn-secondary">
              See Sample Report
            </Link>
          </div>
        </motion.div>

        {/* Live Idea Evaluation Snapshot Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="workspace-surface"
          style={{ border: '1px solid rgba(56, 189, 248, 0.25)', boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.85rem', borderBottom: '1px solid rgba(148, 163, 184, 0.14)' }}>
            <div>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em', color: '#38bdf8', fontWeight: 700 }}>
                Connected Report View
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
                Everything Linked to Your Idea
              </div>
            </div>
            <span className="rel-pill rel-pill-ml">
              {portfolioStats?.total_ideas != null ? `${portfolioStats.total_ideas} Saved Ideas` : 'Instant Report'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ padding: '0.85rem 1rem', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.09)', border: '1px solid rgba(59, 130, 246, 0.26)' }}>
              <div style={{ fontSize: '0.7rem', color: '#60a5fa', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
                YOUR IDEA PROFILE
              </div>
              <div style={{ fontSize: '0.86rem', color: '#e2e8f0' }}>
                Automatic industry detection, key strengths, risks, and similar ideas in your workspace
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.7rem', color: '#34d399', fontWeight: 700, marginBottom: '0.2rem' }}>
                  <IconTarget size={13} />
                  <span>IDEA SCORE</span>
                </div>
                <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>
                  {portfolioStats?.average_score ? `${portfolioStats.average_score}/10 Avg` : '0–10 Rating'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>7 business readiness checks</div>
              </div>

              <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.25)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.7rem', color: '#22d3ee', fontWeight: 700, marginBottom: '0.2rem' }}>
                  <IconTrendingUp size={13} />
                  <span>SUCCESS OUTLOOK</span>
                </div>
                <div className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>66,000+ Peers</div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Real funding &amp; survival trends</div>
              </div>
            </div>

            <div style={{ padding: '0.85rem 1rem', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#a78bfa', fontWeight: 700, letterSpacing: '0.05em' }}>
                  AI STARTUP ADVISOR
                </div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                  Ask questions, refine your pitch, and explore next steps
                </div>
              </div>
              <Link to="/copilot" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <span>Ask Advisor</span>
                <IconArrowRight size={13} />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── What IdeaScope Includes ── */}
      <section className="product-section" aria-label="Platform highlights">
        <div className="stats-inner">
          {PLATFORM_HIGHLIGHTS.map((item) => (
            <div key={item.label} className="stat-item-enhanced">
              <div className="stat-value-enhanced tabular-nums" style={{ fontSize: '1.65rem' }}>{item.value}</div>
              <div className="stat-label-enhanced">{item.label}</div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.25rem' }}>{item.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="product-section">
        <div style={{ marginBottom: '1.75rem' }}>
          <span className="section-badge">How It Works</span>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.45rem' }}>
            From Idea to Action Plan in Four Simple Steps
          </h2>
          <p style={{ color: '#94a3b8', maxWidth: '680px', fontSize: '0.94rem' }}>
            Every saved idea connects your score, real startup comparisons, market health, and AI advice in one organized workspace.
          </p>
        </div>

        <div className="pipeline-grid">
          {WORKFLOW_STEPS.map((node) => (
            <div key={node.step} className="pipeline-node">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="pipeline-step-tag">{node.step}</span>
                <span style={{ color: '#38bdf8' }}>{node.icon}</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>{node.title}</h3>
              <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.55, flex: 1 }}>{node.detail}</p>
              <Link to={node.to} style={{ fontSize: '0.82rem', fontWeight: 700, color: '#38bdf8', marginTop: '0.25rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <span>{node.cta}</span>
                <IconArrowRight size={13} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── Bring Your Own Data & AI Key ── */}
      <section id="datasets" className="product-section">
        <div className="workspace-grid-2">
          <div className="workspace-surface" style={{ borderColor: 'rgba(56, 189, 248, 0.25)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <span className="pipeline-step-tag">Your Own Data</span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              Upload Your Startup Records &amp; Refresh Predictions
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.6, margin: 0, flex: 1 }}>
              Browse the built-in 66,000+ startup records, upload your own industry spreadsheets, record real business outcomes, and update IdeaScope&apos;s prediction engine anytime.
            </p>
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
              <Link to="/datasets" className="btn btn-primary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.84rem' }}>
                Manage Your Datasets
              </Link>
              <Link to="/comparables" className="btn btn-secondary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.84rem' }}>
                View Similar Startups
              </Link>
            </div>
          </div>

          <div className="workspace-surface" style={{ borderColor: 'rgba(16, 185, 129, 0.25)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <span className="pipeline-step-tag" style={{ background: 'rgba(16, 185, 129, 0.14)', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
              Your AI Key
            </span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              Connect Your Preferred AI Assistant Key
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.6, margin: 0, flex: 1 }}>
              Enter your own Google Gemini or OpenAI key in seconds, test the connection, and get personalized reports and advice backed by your stored startup data.
            </p>
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
              <Link to="/settings" className="btn btn-primary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.84rem' }}>
                Set Up AI Key
              </Link>
              <Link to="/copilot" className="btn btn-secondary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.84rem' }}>
                Open AI Advisor
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Live Market Intelligence ── */}
      <section id="market" className="product-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
          <div>
            <span className="section-badge pulse-badge">
              <IconActivity size={14} />
              <span>Live Market Trends</span>
            </span>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.35rem' }}>
              Real Industry Health Across Major Sectors
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.92rem', maxWidth: '640px' }}>
              See which sectors have the strongest growth right now based on 14 leading public companies and {globalSectors.length} startup categories.
            </p>
          </div>
        </div>

        <MarketPulse marketData={marketData} loading={loadingMarket} />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.5rem' }}>
          {globalSectors.slice(0, 18).map((sec) => (
            <span key={sec.name} className="keyword-pill">
              {sec.name}
            </span>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="landing-logo">
              <span className="logo-text">Idea<span className="gradient-text">Scope</span></span>
            </div>
            <p className="footer-tagline">
              Startup Idea Validator &amp; Market Guide — helping founders test ideas, compare real startup outcomes, and build smarter launch plans.
            </p>
          </div>

          <div className="footer-links-group">
            <h4>Workspace</h4>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/submit">Validate New Idea</Link>
            <Link to="/analysis">Full Overview</Link>
            <Link to="/history">Saved Ideas</Link>
          </div>

          <div className="footer-links-group">
            <h4>Insights &amp; Advice</h4>
            <Link to="/powerbi">Charts &amp; Forecasts</Link>
            <Link to="/audit">AI Verification</Link>
            <Link to="/comparables">Similar Startups</Link>
            <Link to="/copilot">AI Advisor</Link>
          </div>

          <div className="footer-links-group">
            <h4>Data &amp; Setup</h4>
            <Link to="/datasets">Your Datasets</Link>
            <Link to="/settings">AI Key Setup</Link>
            <Link to="/insights">Market Trends</Link>
            <a href="https://github.com/mShubham1306/idea_os" target="_blank" rel="noreferrer">
              Project Repository
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>IdeaScope · Startup Idea Validator &amp; Market Guide</p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;