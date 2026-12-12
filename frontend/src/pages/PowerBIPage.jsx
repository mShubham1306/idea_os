import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useActiveIdea } from '../context/IdeaContext';
import PowerBIAnalytics from '../components/PowerBIAnalytics';

export default function PowerBIPage() {
  const { activeIdea } = useActiveIdea();
  const idea = activeIdea.idea || {};
  const detailed = activeIdea.detailed_analysis || {};
  const mlPrediction = activeIdea.ml_prediction || {};
  const geminiAudit = activeIdea.gemini_audit || {};
  const detectedSector = activeIdea.detected_sector || idea.category || 'General';

  return (
    <motion.div
      className="powerbi-page"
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
          marginBottom: '1.5rem',
          paddingBottom: '1.25rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.35rem 0' }}>
            Charts &amp; Funding Forecasts
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
            Visual industry comparisons, funding ranges, and growth outlook for{' '}
            <strong style={{ color: '#38bdf8' }}>
              {idea.title || idea.description?.slice(0, 60) || 'Active Startup Concept'}
            </strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to="/analysis" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}>
            Full Overview
          </Link>
          <Link to="/comparables" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}>
            Similar Startups
          </Link>
          <Link to="/submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}>
            + Validate Idea
          </Link>
        </div>
      </div>

      <PowerBIAnalytics
        mlPrediction={mlPrediction}
        geminiAudit={geminiAudit}
        detailed={detailed}
        scoreData={activeIdea}
        sector={detectedSector}
      />
    </motion.div>
  );
}