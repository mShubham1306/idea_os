import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getDashboardInsights, getMarketSummary } from '../services/api';
import { useActiveIdea } from '../context/IdeaContext';

export default function SettingsPage() {
  const { resetToDemo } = useActiveIdea();
  const [cleared, setCleared] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [marketTickers, setMarketTickers] = useState(14);
  const [savedIdeas, setSavedIdeas] = useState(0);

  useEffect(() => {
    Promise.allSettled([getDashboardInsights(), getMarketSummary()]).then(([dashRes, mktRes]) => {
      if (dashRes.status === 'fulfilled' && mktRes.status === 'fulfilled') {
        setBackendStatus('connected');
        setSavedIdeas(dashRes.value?.data?.total_ideas ?? 0);
        setMarketTickers(mktRes.value?.data?.total_tickers ?? 14);
      } else {
        setBackendStatus('offline');
      }
    });
  }, []);

  const handleClear = () => {
    resetToDemo();
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  };

  return (
    <motion.div
      className="settings-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingBottom: '3rem' }}
    >
      <div style={{ marginBottom: '1.75rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.35rem 0' }}>
          IdeaScope Engine &amp; System Settings
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
          Live backend telemetry, Gemini 3.6 Flash runtime specs, Scikit-Learn model metadata, and session cache controls.
        </p>
      </div>

      <div className="workspace-grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="workspace-surface" style={{ borderColor: 'rgba(6, 182, 212, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
              Google Gemini AI Engine
            </h2>
            <span
              className="rel-pill"
              style={{
                background: backendStatus === 'connected' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                color: backendStatus === 'connected' ? '#10b981' : '#f59e0b',
              }}
            >
              {backendStatus === 'connected' ? 'API Connected' : backendStatus === 'checking' ? 'Checking...' : 'Backend Offline'}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Default Model</span>
              <span style={{ color: '#06b6d4', fontWeight: 600 }}>gemini-3.6-flash</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Configuration</span>
              <span style={{ color: '#cbd5e1', fontWeight: 600 }}>backend/.env (GEMINI_API_KEY)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Capabilities</span>
              <span style={{ color: '#cbd5e1' }}>Expansion, JSON Eval, Audit, Copilot</span>
            </div>
          </div>
        </div>

        <div className="workspace-surface" style={{ borderColor: 'rgba(59, 130, 246, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
              ML &amp; Market Data Pipeline
            </h2>
            <span className="rel-pill rel-pill-sector">66,368 Startups</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>ML Classifier</span>
              <span style={{ color: '#38bdf8', fontWeight: 600 }}>HistGradientBoostingClassifier</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Validation ROC-AUC</span>
              <span style={{ color: '#10b981', fontWeight: 600 }}>0.7536</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>SQLite Registry / Market CSVs</span>
              <span style={{ color: '#f8fafc', fontWeight: 600 }}>{savedIdeas} Ideas · {marketTickers} Tickers</span>
            </div>
          </div>
        </div>
      </div>

      <div className="workspace-surface">
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.45rem' }}>
          Session &amp; Cache Management
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem' }}>
          Clear your locally cached active idea selection and reset the workspace back to the sample concept.
        </p>
        <button type="button" onClick={handleClear} className="btn btn-secondary" style={{ padding: '0.55rem 1.15rem', fontSize: '0.85rem' }}>
          Reset Active Idea Cache
        </button>
        {cleared && (
          <span role="status" style={{ marginLeft: '1rem', color: '#10b981', fontSize: '0.85rem', fontWeight: 600 }}>
            Session reset to sample concept!
          </span>
        )}
      </div>
    </motion.div>
  );
}