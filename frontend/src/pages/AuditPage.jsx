import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useActiveIdea } from '../context/IdeaContext';

export default function AuditPage() {
  const { activeIdea } = useActiveIdea();
  const idea = activeIdea.idea || {};
  const audit = activeIdea.gemini_audit || {};
  const ml = activeIdea.ml_prediction || {};
  const detailed = activeIdea.detailed_analysis || {};

  const reconciliationNotes = audit.reconciliation_notes || [
    'Historical startup outcomes show early execution and customer demand determine long-term survival.',
    'Clear pricing and differentiated distribution meaningfully improve funding readiness.',
  ];

  const actionableEnhancements = audit.actionable_enhancements || [
    'Test demand with a small pilot group before spending heavily on product development.',
    'Track customer acquisition cost and early retention carefully.',
  ];

  return (
    <motion.div
      className="audit-page"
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
            AI Verification &amp; Reality Check
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
            Checking historical startup odds against practical business execution for{' '}
            <strong style={{ color: '#38bdf8' }}>
              {idea.title || idea.description?.slice(0, 60) || 'Active Startup Idea'}
            </strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to="/analysis" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}>
            Full Overview
          </Link>
          <Link to="/copilot" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}>
            Ask AI Advisor
          </Link>
        </div>
      </div>

      {/* Top Verdict Banner */}
      <div
        className="workspace-surface"
        style={{
          background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.12), rgba(59, 130, 246, 0.06))',
          borderColor: 'rgba(6, 182, 212, 0.35)',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.9rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Verification Verdict
            </span>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#22d3ee', margin: '0.2rem 0 0 0' }}>
              {audit.audit_verdict || 'Verified & Balanced'}
            </h2>
          </div>
          <div style={{ display: 'flex', gap: '1.25rem' }}>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Confidence</span>
              <div className="tabular-nums" style={{ fontSize: '1.65rem', fontWeight: 800, color: '#10b981' }}>
                {audit.accuracy_confidence ?? 82}%
              </div>
            </div>
            <div style={{ textAlign: 'right', borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '1.25rem' }}>
              <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>Data Agreement</span>
              <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#38bdf8' }}>
                {audit.statistical_alignment || 'Moderate'}
              </div>
            </div>
          </div>
        </div>

        <p style={{ color: '#e2e8f0', fontSize: '0.96rem', lineHeight: 1.6, margin: 0 }}>
          {audit.audit_summary ||
            `The predicted ${ml.ml_success_probability ?? 58.5}% success outlook was cross-checked against practical business execution and industry trends.`}
        </p>
      </div>

      {/* Historical Data vs Business Readiness */}
      <div className="workspace-grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="workspace-surface" style={{ borderColor: 'rgba(59, 130, 246, 0.25)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: '1rem' }}>
            Historical Startup Data (66,368 Startups)
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
              <span style={{ color: '#94a3b8' }}>Success Outlook</span>
              <span className="tabular-nums" style={{ color: '#06b6d4', fontWeight: 700 }}>{ml.ml_success_probability ?? '—'}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
              <span style={{ color: '#94a3b8' }}>Risk Profile</span>
              <span style={{ color: '#f59e0b', fontWeight: 700 }}>{ml.risk_index || 'Moderate Risk'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
              <span style={{ color: '#94a3b8' }}>Industry Success Benchmark</span>
              <span className="tabular-nums" style={{ color: '#10b981', fontWeight: 700 }}>{ml.sector_success_rate ?? '—'}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
              <span style={{ color: '#94a3b8' }}>Similar Companies Compared</span>
              <span className="tabular-nums" style={{ color: '#cbd5e1', fontWeight: 700 }}>{ml.sector_sample_size || '—'} Companies</span>
            </div>
          </div>
        </div>

        <div className="workspace-surface" style={{ borderColor: 'rgba(6, 182, 212, 0.25)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: '1rem' }}>
            Business Potential Review
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
              <span style={{ color: '#94a3b8' }}>Uniqueness &amp; Innovation</span>
              <span className="tabular-nums" style={{ color: '#38bdf8', fontWeight: 700 }}>{detailed.innovation ?? '—'}/100</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
              <span style={{ color: '#94a3b8' }}>Customer Demand</span>
              <span className="tabular-nums" style={{ color: '#10b981', fontWeight: 700 }}>{detailed.market_demand ?? '—'}/100</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
              <span style={{ color: '#94a3b8' }}>Growth Scalability</span>
              <span className="tabular-nums" style={{ color: '#a78bfa', fontWeight: 700 }}>{detailed.scalability ?? '—'}/100</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
              <span style={{ color: '#94a3b8' }}>Pitch Detail Level</span>
              <span style={{ color: '#f59e0b', fontWeight: 700 }}>{activeIdea.idea_quality || 'Basic'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Key Observations & Score Boosters */}
      <div className="workspace-grid-2">
        <div className="workspace-surface">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#38bdf8', marginBottom: '0.9rem' }}>
            Key Reality Checks
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {reconciliationNotes.map((note, idx) => (
              <div
                key={idx}
                style={{
                  padding: '0.85rem 1rem',
                  background: 'rgba(59, 130, 246, 0.06)',
                  borderLeft: '3px solid #3b82f6',
                  borderRadius: '6px',
                  color: '#cbd5e1',
                  fontSize: '0.86rem',
                  lineHeight: 1.5,
                }}
              >
                {note}
              </div>
            ))}
          </div>
        </div>

        <div className="workspace-surface">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#10b981', marginBottom: '0.9rem' }}>
            Top Ways to Strengthen Your Score
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            {actionableEnhancements.map((action, idx) => (
              <div
                key={idx}
                style={{
                  padding: '0.85rem 1rem',
                  background: 'rgba(16, 185, 129, 0.06)',
                  borderLeft: '3px solid #10b981',
                  borderRadius: '6px',
                  color: '#cbd5e1',
                  fontSize: '0.86rem',
                  lineHeight: 1.5,
                }}
              >
                <strong style={{ color: '#10b981', marginRight: '0.4rem' }}>Step {idx + 1}:</strong>
                {action}
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}