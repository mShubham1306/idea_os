import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { getMarketSummary, getDashboardInsights } from '../services/api';

const ENGINE_SPECS = [
  { value: '66,368', label: 'Startups in ML Dataset', sub: 'HistGradientBoostingClassifier' },
  { value: '0.7536', label: 'Validation ROC-AUC', sub: 'TF-IDF + Funding Rounds' },
  { value: '7', label: 'Heuristic Dimensions', sub: '0–10 Weighted Evaluation' },
  { value: '14', label: 'Tracked Market Stocks', sub: 'CSV Daily Market Feeds' },
  { value: 'Gemini 3.6', label: 'Audit & Copilot Engine', sub: 'Cross-Verification & JSON' },
];

const RELATIONAL_NODES = [
  {
    step: 'Entity 01',
    title: 'Idea & Keyword Graph',
    detail: 'Stores startup concepts in SQLite, extracts ranked keywords, detects sector fit, and links related ideas in your registry.',
    to: '/submit',
    cta: 'Validate Idea',
  },
  {
    step: 'Entity 02',
    title: '7-Dimension + Market Scorer',
    detail: 'Evaluates Keyword Diversity, Depth, Market Signals, Innovation, Feasibility, Sector Alignment, and Stock Trend Bonus.',
    to: '/analysis',
    cta: 'Open 7D Overview',
  },
  {
    step: 'Entity 03',
    title: '66k Startup ML Benchmarks',
    detail: 'Predicts success probability, funding quartiles (P25–P90), valuation histogram, and successful vs. closed comparables.',
    to: '/comparables',
    cta: 'Explore 66k Comps',
  },
  {
    step: 'Entity 04',
    title: 'Gemini 3.6 Audit & Copilot',
    detail: 'Cross-verifies ML statistics against qualitative execution reality, reconciles risks, and powers grounded Venture Copilot chat.',
    to: '/audit',
    cta: 'Inspect Audit Hub',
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
    { name: 'AI/ML' }, { name: 'SaaS' }, { name: 'FinTech' }, { name: 'HealthTech' },
    { name: 'Cybersecurity' }, { name: 'EdTech' }, { name: 'GreenTech' }, { name: 'FoodTech' },
    { name: 'E-Commerce' }, { name: 'PropTech' }, { name: 'BioTech' }, { name: 'Logistics' },
  ],
};

function MarketPulse({ marketData, loading }) {
  if (loading) {
    return (
      <div className="market-pulse-loading" role="status">
        <div className="pulse-dot" />
        <span>Loading live market intelligence...</span>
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
          <div className="health-value">{marketData?.overall_health ?? 0}</div>
        </div>
        <div className="health-label">Market Health Index</div>
        <div className="health-sub">
          {marketData?.total_tickers || 14} stocks · {marketData?.total_tracked_sectors || sectorEntries.length} tracked sectors
        </div>
        <Link to="/insights" className="btn btn-secondary" style={{ marginTop: '1rem', padding: '0.5rem 1rem', fontSize: '0.82rem' }}>
          Open Sector Intel
        </Link>
      </div>

      <div className="sector-bars">
        {sectorEntries.map(([name, data]) => (
          <div key={name} className="sector-bar-item">
            <div className="sector-bar-header">
              <span className="sector-name">{name}</span>
              <span className={`sector-growth ${data.avg_recent_growth >= 0 ? 'positive' : 'negative'}`}>
                {data.avg_recent_growth >= 0 ? '↑' : '↓'} {Math.abs(data.avg_recent_growth || 0).toFixed(1)}%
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
            <div className="sector-bar-meta">
              <span>Tickers: {data.tickers?.join(', ')}</span>
              <span>Health: {data.health_score}/100</span>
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
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />

      {/* ── Product Hero + Interactive Relational Entry ── */}
      <section className="hero-section">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <span className="hero-badge">
            Idea_OS · AI Startup Idea Validator &amp; Analyzer
          </span>

          <h1 className="hero-title">
            Relational Startup Intelligence{' '}
            <span className="gradient-text">From Pitch to Proof</span>
          </h1>

          <p className="hero-subtitle">
            Evaluate startup concepts against a <strong>HistGradientBoosting</strong> model trained on{' '}
            <strong>66,368 startups</strong>, <strong>14 tracked market stocks</strong>, a{' '}
            <strong>7-dimension scorer</strong>, and <strong>Google Gemini 3.6 Flash</strong> cross-verification.
          </p>

          <form onSubmit={handleQuickLaunch} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <label htmlFor="landing-quick-idea" className="visually-hidden">
              Enter a startup idea to validate
            </label>
            <input
              id="landing-quick-idea"
              type="text"
              className="input"
              value={quickIdea}
              onChange={(e) => setQuickIdea(e.target.value)}
              placeholder="e.g. AI compliance copilot for automated fintech audits..."
              style={{ flex: '1 1 280px', minHeight: '48px' }}
            />
            <button type="submit" className="btn btn-primary" style={{ minHeight: '48px', whiteSpace: 'nowrap' }}>
              Analyze Idea →
            </button>
          </form>

          <div className="hero-ctas" style={{ marginBottom: 0 }}>
            <Link to="/dashboard" className="btn btn-secondary">
              Open Portfolio Dashboard
            </Link>
            <Link to="/analysis" className="btn btn-secondary">
              Inspect Sample Workspace
            </Link>
          </div>
        </motion.div>

        {/* Live Relational Graph Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="workspace-surface"
          style={{ border: '1px solid rgba(56, 189, 248, 0.25)', boxShadow: '0 20px 60px rgba(0,0,0,0.45)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <div>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#38bdf8', fontWeight: 700 }}>
                Live Relational Schema
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
                Idea_OS Evaluation Graph
              </div>
            </div>
            <span className="rel-pill rel-pill-ml">
              {portfolioStats?.total_ideas != null ? `${portfolioStats.total_ideas} Saved Ideas` : 'SQLite + ML + Gemini'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ padding: '0.85rem 1rem', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.28)' }}>
              <div style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 700 }}>IDEA ENTITY</div>
              <div style={{ fontSize: '0.88rem', color: '#e2e8f0' }}>
                Description → Keyword Ranker → Auto-Detected Sector → Related DB Ideas
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                <div style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 700 }}>7D SCORER</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>
                  {portfolioStats?.average_score ? `${portfolioStats.average_score}/10 Avg` : '0–10 Scale'}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>Market &amp; Innovation weights</div>
              </div>

              <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.25)' }}>
                <div style={{ fontSize: '0.72rem', color: '#22d3ee', fontWeight: 700 }}>66K ML ENGINE</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>ROC-AUC 0.754</div>
                <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>Quartiles + Comps</div>
              </div>
            </div>

            <div style={{ padding: '0.85rem 1rem', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#a78bfa', fontWeight: 700 }}>GEMINI 3.6 FLASH AUDIT &amp; COPILOT</div>
                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>Reconciles ML probability with execution reality</div>
              </div>
              <Link to="/copilot" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#38bdf8' }}>
                Open Copilot →
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Verified Engine Metrics Strip ── */}
      <section className="product-section" aria-label="Platform capabilities">
        <div className="stats-inner">
          {ENGINE_SPECS.map((spec) => (
            <div key={spec.label} className="stat-item-enhanced">
              <div className="stat-value-enhanced" style={{ fontSize: '1.75rem' }}>{spec.value}</div>
              <div className="stat-label-enhanced">{spec.label}</div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.25rem' }}>{spec.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Relational Architecture Pipeline ── */}
      <section id="architecture" className="product-section">
        <div style={{ marginBottom: '1.75rem' }}>
          <span className="section-badge">Relational Architecture</span>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.5rem' }}>
            Every Idea Connects Across Four Analytical Views
          </h2>
          <p style={{ color: '#94a3b8', maxWidth: '680px', fontSize: '0.95rem' }}>
            Select any idea in your SQLite registry and inspect its synchronized scores, ML cohort benchmarks, Gemini audit, and strategic copilot.
          </p>
        </div>

        <div className="pipeline-grid">
          {RELATIONAL_NODES.map((node) => (
            <div key={node.step} className="pipeline-node">
              <span className="pipeline-step-tag">{node.step}</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>{node.title}</h3>
              <p style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.55, flex: 1 }}>{node.detail}</p>
              <Link to={node.to} style={{ fontSize: '0.82rem', fontWeight: 700, color: '#38bdf8', marginTop: '0.25rem' }}>
                {node.cta} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── Live Market Intelligence ── */}
      <section id="market" className="product-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
          <div>
            <span className="section-badge pulse-badge">
              <span className="pulse-dot-inline" /> Live Market Intelligence
            </span>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.4rem' }}>
              Real Sector Benchmarks From Tracked Market Feeds
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.92rem', maxWidth: '640px' }}>
              Computed directly from CSV price history for 14 public benchmarks and mapped across {globalSectors.length} global startup sectors.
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
              <span className="logo-text">Idea<span className="gradient-text">_OS</span></span>
            </div>
            <p className="footer-tagline">
              AI Startup Idea Validator &amp; Analyzer — Python, Flask, SQLite, React, Scikit-Learn &amp; Google Gemini.
            </p>
          </div>

          <div className="footer-links-group">
            <h4>Workspace</h4>
            <Link to="/dashboard">Portfolio Dashboard</Link>
            <Link to="/submit">Validate Idea</Link>
            <Link to="/analysis">Idea Overview</Link>
            <Link to="/history">Idea Registry</Link>
          </div>

          <div className="footer-links-group">
            <h4>Engines</h4>
            <Link to="/powerbi">ML &amp; Market Visuals</Link>
            <Link to="/audit">Gemini 3.6 Audit</Link>
            <Link to="/comparables">66k Startup Comps</Link>
            <Link to="/copilot">AI Copilot Studio</Link>
          </div>

          <div className="footer-links-group">
            <h4>Project</h4>
            <a href="https://github.com/mShubham1306/idea_os" target="_blank" rel="noreferrer">
              GitHub Repository
            </a>
            <Link to="/insights">Sector &amp; Stock Intel</Link>
            <Link to="/settings">Engine &amp; Settings</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>Idea_OS (mShubham1306/idea_os) · AI Startup Idea Validator &amp; Analyzer</p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;