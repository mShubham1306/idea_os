import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useActiveIdea } from '../context/IdeaContext';
import { submitIdeaFeedback } from '../services/api';

export default function ComparablesPage() {
  const { activeIdea } = useActiveIdea();
  const idea = activeIdea.idea || {};
  const ml = activeIdea.ml_prediction || {};
  const quartiles = ml.sector_quartiles || { p25: 75000, median: 450000, p75: 2200000, p90: 8500000 };
  const successComps = ml.historical_comparables?.success || [];
  const cautionaryComps = ml.historical_comparables?.cautionary || [];
  const positives = ml.driving_factors?.positives || [];
  const cautions = ml.driving_factors?.cautions || [];

  const [feedbackIdea, setFeedbackIdea] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState('operating');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const formatCurrency = (val) => {
    if (!val) return '$0';
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
    return `$${val}`;
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackIdea.trim()) return;
    setSubmitting(true);
    try {
      await submitIdeaFeedback(feedbackIdea.trim(), ml.matched_sector || 'General', feedbackStatus);
      setFeedbackMsg('Startup outcome saved! Visit Your Datasets to refresh predictions with this new record.');
      setFeedbackIdea('');
    } catch {
      setFeedbackMsg('Could not save this outcome right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      className="comparables-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingBottom: '3rem' }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.75rem',
          paddingBottom: '1.25rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.35rem 0' }}>
            Similar Startups &amp; Funding Benchmarks
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
            Real funding levels and company outcomes in{' '}
            <strong style={{ color: '#38bdf8' }}>{ml.matched_sector || activeIdea.detected_sector || 'General'}</strong> for{' '}
            <strong style={{ color: '#cbd5e1' }}>{idea.title || idea.description?.slice(0, 60) || 'Active Concept'}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to="/datasets" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}>
            Manage Datasets
          </Link>
          <Link to="/powerbi" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}>
            Charts &amp; Forecasts
          </Link>
        </div>
      </div>

      {/* Funding Benchmarks */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="workspace-surface" style={{ borderLeft: '4px solid #94a3b8' }}>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase' }}>Early Seed Level</div>
          <div className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800, color: '#f8fafc', margin: '0.2rem 0' }}>{formatCurrency(quartiles.p25)}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Starting traction funding</div>
        </div>

        <div className="workspace-surface" style={{ borderLeft: '4px solid #06b6d4' }}>
          <div style={{ fontSize: '0.74rem', color: '#06b6d4', textTransform: 'uppercase' }}>Typical Median</div>
          <div className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800, color: '#06b6d4', margin: '0.2rem 0' }}>{formatCurrency(quartiles.median)}</div>
          <div style={{ fontSize: '0.75rem', color: '#38bdf8' }}>Most common early funding</div>
        </div>

        <div className="workspace-surface" style={{ borderLeft: '4px solid #3b82f6' }}>
          <div style={{ fontSize: '0.74rem', color: '#3b82f6', textTransform: 'uppercase' }}>Growth Stage</div>
          <div className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800, color: '#3b82f6', margin: '0.2rem 0' }}>{formatCurrency(quartiles.p75)}</div>
          <div style={{ fontSize: '0.75rem', color: '#93c5fd' }}>Expansion capital</div>
        </div>

        <div className="workspace-surface" style={{ borderLeft: '4px solid #10b981' }}>
          <div style={{ fontSize: '0.74rem', color: '#10b981', textTransform: 'uppercase' }}>Category Leaders</div>
          <div className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800, color: '#10b981', margin: '0.2rem 0' }}>{formatCurrency(quartiles.p90)}</div>
          <div style={{ fontSize: '0.75rem', color: '#6ee7b7' }}>Top 10% funded startups</div>
        </div>
      </div>

      {/* Key Factors */}
      {(positives.length > 0 || cautions.length > 0) && (
        <div className="workspace-grid-2" style={{ marginBottom: '1.5rem' }}>
          <div className="workspace-surface" style={{ borderColor: 'rgba(16, 185, 129, 0.25)' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#10b981', marginBottom: '0.75rem' }}>
              Encouraging Market Signals
            </h2>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', color: '#cbd5e1', fontSize: '0.86rem' }}>
              {positives.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
          <div className="workspace-surface" style={{ borderColor: 'rgba(245, 158, 11, 0.25)' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#f59e0b', marginBottom: '0.75rem' }}>
              Challenges to Watch
            </h2>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', color: '#cbd5e1', fontSize: '0.86rem' }}>
              {cautions.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* Real Company Examples */}
      <div className="workspace-grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="workspace-surface" style={{ borderColor: 'rgba(16, 185, 129, 0.25)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#10b981', marginBottom: '0.5rem' }}>
            Successful &amp; Funded Peers
          </h3>
          <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginBottom: '1rem' }}>
            Startups in this space that raised funding and continued growing or exited:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {successComps.length > 0 ? (
              successComps.map((comp, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.8rem 1rem',
                    background: 'rgba(16, 185, 129, 0.06)',
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                    borderRadius: '10px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.92rem' }}>{comp.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'capitalize' }}>Status: {comp.status}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="tabular-nums" style={{ color: '#10b981', fontWeight: 800, fontSize: '1rem' }}>{formatCurrency(comp.funding_numeric)}</div>
                    <div style={{ fontSize: '0.7rem', color: '#6ee7b7' }}>Total Raised</div>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>No funded examples found for this category.</p>
            )}
          </div>
        </div>

        <div className="workspace-surface" style={{ borderColor: 'rgba(244, 63, 94, 0.25)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f43f5e', marginBottom: '0.5rem' }}>
            Cautionary Closed Companies
          </h3>
          <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginBottom: '1rem' }}>
            Startups in this space that later shut down:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {cautionaryComps.length > 0 ? (
              cautionaryComps.map((comp, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.8rem 1rem',
                    background: 'rgba(244, 63, 94, 0.06)',
                    border: '1px solid rgba(244, 63, 94, 0.2)',
                    borderRadius: '10px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.92rem' }}>{comp.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#f43f5e' }}>Status: Closed</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="tabular-nums" style={{ color: '#cbd5e1', fontWeight: 700, fontSize: '0.95rem' }}>{formatCurrency(comp.funding_numeric)}</div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Funding</div>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>No closed companies flagged in this category.</p>
            )}
          </div>
        </div>
      </div>

      {/* Add Startup Outcome */}
      <div className="workspace-surface" style={{ borderColor: 'rgba(59, 130, 246, 0.3)' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.35rem' }}>
          Record a Real Startup Outcome
        </h3>
        <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginBottom: '1.1rem' }}>
          Add real-world startup outcomes so IdeaScope improves future industry forecasts.
        </p>

        <form onSubmit={handleFeedbackSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
          <div style={{ flex: '1 1 280px' }}>
            <label htmlFor="feedback-idea" className="form-label" style={{ fontSize: '0.76rem' }}>
              Startup Name or Summary
            </label>
            <input
              id="feedback-idea"
              type="text"
              className="input"
              placeholder="Startup name or short description..."
              value={feedbackIdea}
              onChange={(e) => setFeedbackIdea(e.target.value)}
              style={{ padding: '0.65rem 0.9rem', fontSize: '0.86rem' }}
            />
          </div>

          <div style={{ flex: '0 1 220px' }}>
            <label htmlFor="feedback-status" className="form-label" style={{ fontSize: '0.76rem' }}>
              Outcome
            </label>
            <select
              id="feedback-status"
              className="select"
              value={feedbackStatus}
              onChange={(e) => setFeedbackStatus(e.target.value)}
              style={{ padding: '0.65rem 2rem 0.65rem 0.9rem', fontSize: '0.86rem' }}
            >
              <option value="operating">Operating / Growing</option>
              <option value="acquired">Acquired / Exit</option>
              <option value="closed">Closed / Discontinued</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting || !feedbackIdea.trim()}
            className="btn btn-primary"
            style={{ padding: '0.68rem 1.25rem', fontSize: '0.86rem' }}
          >
            {submitting ? 'Saving...' : 'Save Outcome'}
          </button>
        </form>
        {feedbackMsg && (
          <p role="status" style={{ fontSize: '0.82rem', color: '#06b6d4', marginTop: '0.75rem', marginBottom: 0 }}>
            {feedbackMsg}
          </p>
        )}
      </div>
    </motion.div>
  );
}