import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useActiveIdea } from '../context/IdeaContext';
import IdeaAIChatDrawer from '../components/IdeaAIChatDrawer';

const qualityConfig = {
  Vague: { color: '#f43f5e', bg: 'rgba(244,63,94,0.15)', label: 'Vague Input' },
  Basic: { color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', label: 'Basic Concept' },
  Good: { color: '#3b82f6', bg: 'rgba(59,130,246,0.15)', label: 'Good Detail' },
  Detailed: { color: '#10b981', bg: 'rgba(16,185,129,0.15)', label: 'Detailed Spec' },
};

const DIMENSION_MAX = {
  keyword_diversity: 1.5,
  description_quality: 1.5,
  market_signals: 1.5,
  innovation: 1.5,
  feasibility: 1.0,
  market_alignment: 1.5,
  market_trend: 1.0,
};

const TABS = [
  { id: 'scoring', label: '7-Dimension Evaluation' },
  { id: 'relations', label: 'Sector & Related Graph' },
  { id: 'strategy', label: 'SWOT & Execution Roadmap' },
];

export default function Analysis() {
  const location = useLocation();
  const { activeIdea, setActiveIdea, selectIdeaById, loadingIdea } = useActiveIdea();
  const [activeTab, setActiveTab] = useState('scoring');

  useEffect(() => {
    if (location.state && location.state.idea) {
      setActiveIdea(location.state);
    }
  }, [location.state]);

  const data = location.state && location.state.idea ? location.state : activeIdea;
  const report = data?.report || {};
  const idea = data?.idea || {};
  const detailed = data?.detailed_analysis || {};
  const score = data?.score ?? report.score ?? 0;
  const sentiment = data?.sentiment || report.sentiment || 'neutral';
  const scoreComponents = data?.score_components || {};
  const scoringExplanations = data?.scoring_explanations || {};
  const dimensionInfo = data?.dimension_info || {};
  const improvementTips = data?.improvement_tips || [];
  const relatedIdeas = data?.related_ideas || [];
  const relatedSectors = data?.related_sectors || [];
  const sectorIntel = data?.sector_intel || {};
  const keywords = report.keywords ? report.keywords.split(',').filter(Boolean) : [];
  const execPlan = data?.execution_plan || report.execution_plan || '';
  const summary = data?.summary || detailed.summary || '';
  const ideaQuality = data?.idea_quality || 'Basic';
  const detectedSector = data?.detected_sector || idea.category || 'General';
  const mlPrediction = data?.ml_prediction || {};
  const geminiAudit = data?.gemini_audit || {};

  const circumference = 2 * Math.PI * 66;
  const scorePercent = Math.min(100, Math.max(0, (Number(score) / 10) * 100));
  const dashOffset = circumference - (scorePercent / 100) * circumference;
  const qConfig = qualityConfig[ideaQuality] || qualityConfig.Basic;

  const handleTabKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveTab(TABS[(idx + 1) % TABS.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
    }
  };

  if (!data || (!data.report && !data.score && !data.idea)) {
    return (
      <div className="analysis-page">
        <div className="empty-state">
          <div className="empty-state-icon" aria-hidden="true">0</div>
          <h3>No Active Idea Loaded</h3>
          <p>Submit a new startup idea or pick an evaluated idea from your Registry.</p>
          <Link to="/submit" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
            Validate New Idea
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="analysis-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      style={{ paddingBottom: '4rem' }}
    >
      {/* ── Idea Entity Header ── */}
      <div
        className="workspace-surface"
        style={{ marginBottom: '1.5rem', borderColor: 'rgba(56, 189, 248, 0.22)' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.85rem' }}>
          <div style={{ flex: '1 1 500px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
              <span className="rel-pill" style={{ background: qConfig.bg, color: qConfig.color, border: `1px solid ${qConfig.color}44` }}>
                {qConfig.label}
              </span>
              <span className="rel-pill rel-pill-sector">{detectedSector}</span>
              {relatedSectors
                .filter((s) => s !== detectedSector)
                .slice(0, 2)
                .map((sec) => (
                  <span key={sec} className="keyword-pill" style={{ fontSize: '0.72rem', padding: '0.18rem 0.55rem' }}>
                    {sec}
                  </span>
                ))}
            </div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.4rem 0' }}>
              {idea.title || 'Evaluated Startup Concept'}
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
              {idea.description}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <Link to="/powerbi" className="btn btn-secondary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}>
              ML &amp; Visuals
            </Link>
            <Link to="/audit" className="btn btn-secondary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}>
              Gemini Audit
            </Link>
            <Link to="/comparables" className="btn btn-secondary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}>
              66k Comps
            </Link>
            <Link to="/copilot" className="btn btn-primary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}>
              Copilot Studio
            </Link>
          </div>
        </div>

        {/* Executive Summary */}
        {summary && (
          <div style={{ padding: '0.9rem 1.1rem', background: 'rgba(2, 6, 23, 0.55)', borderRadius: '10px', borderLeft: '3px solid #06b6d4', color: '#e2e8f0', fontSize: '0.92rem', lineHeight: 1.6 }}>
            {summary}
          </div>
        )}

        {/* Keywords */}
        {keywords.length > 0 && (
          <div className="keyword-pills" style={{ marginTop: '0.9rem' }}>
            {keywords.map((kw) => (
              <span key={kw} className="keyword-pill" style={{ fontSize: '0.75rem' }}>
                #{kw.trim()}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── Accessible Relational View Tabs ── */}
      <div
        role="tablist"
        aria-label="Idea evaluation sections"
        style={{
          display: 'flex',
          gap: '0.45rem',
          flexWrap: 'wrap',
          marginBottom: '1.5rem',
          background: 'rgba(15, 23, 42, 0.78)',
          padding: '0.4rem',
          borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        {TABS.map((tab, idx) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              style={{
                padding: '0.55rem 1.05rem',
                borderRadius: '9px',
                fontSize: '0.85rem',
                fontWeight: 600,
                background: selected ? 'linear-gradient(135deg, #3b82f6, #06b6d4)' : 'transparent',
                color: selected ? '#ffffff' : '#94a3b8',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── TAB 1: 7-Dimension Evaluation ── */}
      {activeTab === 'scoring' && (
        <div role="tabpanel" id="panel-scoring" aria-labelledby="tab-scoring" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="workspace-grid-2">
            {/* Left: Viability Gauge & Linked Engine KPIs */}
            <div className="workspace-surface" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
              <span style={{ fontSize: '0.76rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                7-Dimension Heuristic Score
              </span>

              <div style={{ position: 'relative', width: '156px', height: '156px', margin: '1rem 0' }}>
                <svg width="156" height="156" viewBox="0 0 156 156" aria-hidden="true">
                  <circle cx="78" cy="78" r="66" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="11" />
                  <circle
                    cx="78"
                    cy="78"
                    r="66"
                    fill="none"
                    stroke="url(#scoreGrad)"
                    strokeWidth="11"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    transform="rotate(-90 78 78)"
                  />
                  <defs>
                    <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '2.25rem', fontWeight: 800, color: '#f8fafc' }}>
                    {typeof score === 'number' ? score.toFixed(1) : score}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>out of 10</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '0.85rem' }}>
                <span className={`sentiment-badge ${sentiment}`}>Sentiment: {sentiment}</span>
                <span className="rel-pill" style={{ background: 'rgba(245, 158, 11, 0.14)', color: '#fbbf24' }}>
                  Risk: {detailed.risk_level || 'Medium'}
                </span>
              </div>

              {/* Linked Engine Snapshot */}
              <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginTop: '0.35rem' }}>
                <Link to="/comparables" style={{ padding: '0.65rem', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.25)', textAlign: 'left' }}>
                  <div style={{ fontSize: '0.7rem', color: '#22d3ee', fontWeight: 700 }}>66K ML PROBABILITY</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc' }}>{mlPrediction.ml_success_probability ?? '—'}%</div>
                </Link>
                <Link to="/audit" style={{ padding: '0.65rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', textAlign: 'left' }}>
                  <div style={{ fontSize: '0.7rem', color: '#34d399', fontWeight: 700 }}>GEMINI AUDIT</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc' }}>{geminiAudit.accuracy_confidence ?? '—'}% Conf.</div>
                </Link>
              </div>
            </div>

            {/* Right: Qualitative Signals */}
            <div className="workspace-surface" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                Qualitative Evaluation Signals
              </h2>

              {[
                { label: 'Innovation', val: detailed.innovation ?? 60, color: '#f59e0b' },
                { label: 'Market Demand', val: detailed.market_demand ?? 65, color: '#06b6d4' },
                { label: 'Scalability', val: detailed.scalability ?? 65, color: '#10b981' },
              ].map((m) => (
                <div key={m.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.3rem' }}>
                    <span style={{ color: '#cbd5e1' }}>{m.label}</span>
                    <span style={{ color: m.color, fontWeight: 700 }}>{m.val}/100</span>
                  </div>
                  <div style={{ height: '7px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${m.val}%`, height: '100%', background: m.color, borderRadius: '4px' }} />
                  </div>
                </div>
              ))}

              <div className="quick-info-grid" style={{ marginTop: '0.25rem' }}>
                <div className="quick-info-item">
                  <span className="qi-label">Target Audience</span>
                  <span className="qi-value">{detailed.target_audience || 'Not specified'}</span>
                </div>
                <div className="quick-info-item">
                  <span className="qi-label">Monetization Model</span>
                  <span className="qi-value">{detailed.monetization || 'Not specified'}</span>
                </div>
                <div className="quick-info-item">
                  <span className="qi-label">Competitive Advantage</span>
                  <span className="qi-value">{detailed.competitive_advantage || 'Differentiation analysis pending'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Dimension Breakdown Matrix */}
          {Object.keys(scoreComponents).length > 0 && (
            <div className="workspace-surface">
              <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                7-Dimension Scoring Breakdown
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.15rem' }}>
                Computed across text signals, market fundamentals, and tracked sector performance
              </p>
              <div className="what-analyzed-grid">
                {Object.entries(scoreComponents).map(([key, val]) => {
                  const info = dimensionInfo[key] || { icon: '•', title: key.replace(/_/g, ' '), what: '' };
                  const maxScore = DIMENSION_MAX[key] || 1.5;
                  const pct = Math.min(100, Math.round((Number(val) / maxScore) * 100));
                  return (
                    <div key={key} className="dimension-card">
                      <div className="dim-header">
                        <span className="dim-icon" aria-hidden="true">{info.icon}</span>
                        <div className="dim-title-group">
                          <span className="dim-title">{info.title}</span>
                          <span className="dim-score">{val} / {maxScore}</span>
                        </div>
                      </div>
                      <div className="dim-bar-track">
                        <div className="dim-bar-fill" style={{ width: `${pct}%`, background: 'var(--gradient-accent)' }} />
                      </div>
                      {info.what && <p className="dim-what">{info.what}</p>}
                      {scoringExplanations[key] && <p className="dim-explanation">{scoringExplanations[key]}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Improvement Tips & Refined Idea */}
          {(improvementTips.length > 0 || (detailed.refined_idea && detailed.refined_idea !== idea.description)) && (
            <div className="workspace-grid-2">
              {improvementTips.length > 0 && (
                <div className="workspace-surface" style={{ borderColor: 'rgba(6, 182, 212, 0.25)' }}>
                  <h2 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#22d3ee', marginBottom: '0.85rem' }}>
                    Targeted Score Improvement Tips
                  </h2>
                  <div className="tips-list">
                    {improvementTips.map((tip, idx) => (
                      <div key={idx} className="tip-item">{tip}</div>
                    ))}
                  </div>
                </div>
              )}

              {detailed.refined_idea && detailed.refined_idea !== idea.description && (
                <div className="workspace-surface" style={{ borderColor: 'rgba(16, 185, 129, 0.25)' }}>
                  <h2 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#34d399', marginBottom: '0.85rem' }}>
                    Refined Concept Suggestion
                  </h2>
                  <p className="refined-idea-text" style={{ margin: 0 }}>
                    {detailed.refined_idea}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: Sector & Related Ideas Graph ── */}
      {activeTab === 'relations' && (
        <div role="tabpanel" id="panel-relations" aria-labelledby="tab-relations" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Sector Market Intelligence */}
          <div className="workspace-surface">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0 }}>
                  Linked Sector Intelligence: {sectorIntel.detected_sector || detectedSector}
                </h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
                  {sectorIntel.description || 'Mapped to tracked stock benchmarks from CSV datasets'}
                  {sectorIntel.growth_outlook ? ` · Growth Multiplier: ${sectorIntel.growth_outlook}x` : ''}
                </p>
              </div>
              <Link to="/insights" className="btn btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}>
                Full Sector &amp; Stock Intel →
              </Link>
            </div>

            {sectorIntel.market_data && Object.keys(sectorIntel.market_data).length > 0 ? (
              <div className="workspace-grid-2">
                {Object.entries(sectorIntel.market_data).map(([secName, m]) => (
                  <div key={secName} style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(56,189,248,0.2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <strong style={{ color: '#f8fafc' }}>{secName}</strong>
                      <span className={`score-badge ${m.health_score >= 70 ? 'high' : m.health_score >= 50 ? 'medium' : 'low'}`}>
                        Health {m.health_score}/100
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#94a3b8', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                      <span>Tickers: <strong style={{ color: '#cbd5e1' }}>{m.tickers?.join(', ')}</strong></span>
                      <span>Recent Growth: <strong style={{ color: m.avg_recent_growth >= 0 ? '#10b981' : '#f43f5e' }}>{m.avg_recent_growth}%</strong></span>
                      <span>Volatility: <strong style={{ color: '#cbd5e1' }}>{m.avg_volatility}%</strong></span>
                      <span>Bullish Trend: <strong style={{ color: '#38bdf8' }}>{m.trend_bullish_pct}%</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
                Submit or reload this idea while connected to the Flask backend to inspect live CSV market metrics for its mapped sector.
              </p>
            )}
          </div>

          {/* Related Ideas in Registry */}
          <div className="workspace-surface">
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Related Ideas in SQLite Registry
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Other evaluated ideas sharing domain keywords — click any card to switch active workspace context
            </p>

            {relatedIdeas.length > 0 ? (
              <div className="workspace-grid-3">
                {relatedIdeas.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    disabled={loadingIdea || !rel.report_id}
                    onClick={() => rel.report_id && selectIdeaById(rel.report_id)}
                    style={{
                      textAlign: 'left',
                      padding: '1rem',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(59, 130, 246, 0.25)',
                      color: '#f8fafc',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <span className="keyword-pill" style={{ fontSize: '0.72rem' }}>{rel.category || 'General'}</span>
                      {rel.score != null && <span className="score-badge high">{rel.score}/10</span>}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.3rem' }}>
                      {rel.title || rel.description?.slice(0, 60)}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                      {rel.description?.slice(0, 100)}{(rel.description?.length || 0) > 100 ? '...' : ''}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
                No overlapping keyword matches found yet in the saved registry.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 3: SWOT & Execution Roadmap ── */}
      {activeTab === 'strategy' && (
        <div role="tabpanel" id="panel-strategy" aria-labelledby="tab-strategy" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="workspace-grid-2">
            <div className="workspace-surface" style={{ borderColor: 'rgba(16, 185, 129, 0.28)' }}>
              <h2 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#10b981', marginBottom: '0.9rem' }}>
                Key Strengths
              </h2>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {(detailed.strengths || ['Clear core value proposition']).map((s, i) => (
                  <li key={i} style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.5 }}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="workspace-surface" style={{ borderColor: 'rgba(244, 63, 94, 0.28)' }}>
              <h2 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#f43f5e', marginBottom: '0.9rem' }}>
                Key Risks &amp; Weaknesses
              </h2>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {(detailed.weaknesses || ['Early-stage execution and market validation risk']).map((w, i) => (
                  <li key={i} style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.5 }}>{w}</li>
                ))}
              </ul>
            </div>
          </div>

          {execPlan && (
            <div className="workspace-surface">
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#38bdf8', marginBottom: '0.85rem' }}>
                Execution Roadmap
              </h2>
              <div style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.65, whiteSpace: 'pre-line' }}>
                {execPlan}
              </div>
            </div>
          )}

          {Array.isArray(detailed.recommendations) && detailed.recommendations.length > 0 && (
            <div className="workspace-surface" style={{ borderColor: 'rgba(59, 130, 246, 0.25)' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#06b6d4', marginBottom: '0.85rem' }}>
                Recommended Founder Next Steps
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {detailed.recommendations.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '0.8rem 1rem',
                      background: 'rgba(6, 182, 212, 0.06)',
                      borderLeft: '3px solid #06b6d4',
                      borderRadius: '6px',
                      color: '#e2e8f0',
                      fontSize: '0.88rem',
                    }}
                  >
                    <strong style={{ color: '#06b6d4', marginRight: '0.5rem' }}>Step {i + 1}:</strong>
                    {r}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Floating AI Copilot Chat Drawer */}
      <IdeaAIChatDrawer
        ideaContext={{
          idea_text: idea.title || idea.description,
          score,
          ml_success_probability: mlPrediction.ml_success_probability,
          sector: detectedSector,
          innovation: detailed.innovation,
          market_demand: detailed.market_demand,
          strengths: detailed.strengths,
          weaknesses: detailed.weaknesses,
        }}
      />
    </motion.div>
  );
}