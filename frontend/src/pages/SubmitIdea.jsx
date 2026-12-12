import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { analyzeIdea } from '../services/api';
import AnimatedButton from '../components/AnimatedButton';
import Loader from '../components/Loader';
import { useActiveIdea } from '../context/IdeaContext';

const CATEGORIES = [
  'Auto-Detect (Recommended)',
  'AI/ML', 'SaaS', 'FinTech', 'HealthTech', 'EdTech',
  'E-Commerce', 'GreenTech', 'FoodTech', 'PropTech',
  'Cybersecurity', 'Logistics', 'BioTech', 'Other',
];

const EXAMPLE_PROMPTS = [
  {
    label: 'FinTech Compliance AI',
    category: 'FinTech',
    text: 'An AI regulatory compliance copilot for mid-sized fintech startups that automates transaction monitoring, flags audit gaps in real time, and integrates via REST API with subscription pricing.',
  },
  {
    label: 'HealthTech Remote Triage',
    category: 'HealthTech',
    text: 'A telemedicine triage platform using wearable vitals and predictive ML to monitor chronic cardiac patients at home, reducing hospital readmissions through B2B clinic partnerships.',
  },
  {
    label: 'GreenTech Grid Storage',
    category: 'GreenTech',
    text: 'An IoT energy optimization SaaS that pairs commercial rooftop solar with battery dispatch forecasting to lower peak electricity tariffs for logistics warehouses.',
  },
];

function getReadinessLabel(text) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  if (words === 0) return { label: 'Waiting for input', color: '#64748b', words: 0 };
  if (words < 8) return { label: 'Vague (add target users & model)', color: '#ef4444', words };
  if (words < 25) return { label: 'Basic (add monetization & differentiation)', color: '#f59e0b', words };
  if (words < 80) return { label: 'Good Detail', color: '#3b82f6', words };
  return { label: 'Detailed Specification', color: '#10b981', words };
}

export default function SubmitIdea() {
  const location = useLocation();
  const [idea, setIdea] = useState(location.state?.prefillIdea || '');
  const [category, setCategory] = useState('Auto-Detect (Recommended)');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setActiveIdea, refreshHistory } = useActiveIdea();

  useEffect(() => {
    if (location.state?.prefillIdea) {
      setIdea(location.state.prefillIdea);
    }
  }, [location.state?.prefillIdea]);

  const readiness = getReadinessLabel(idea);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!idea.trim()) {
      setError('Please describe your startup idea before running validation.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const selectedCat = category && category !== 'Auto-Detect (Recommended)' ? category : undefined;
      const res = await analyzeIdea(idea.trim(), selectedCat);
      setActiveIdea(res.data);
      refreshHistory();
      navigate('/analysis', { state: res.data });
    } catch (err) {
      setError('Analysis request failed. Ensure the Flask backend is running on port 5000.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: '1rem' }}>
        <Loader text="Running 7D Scorer, 66k ML Model, Market Benchmarks & Gemini 3.6 Audit..." />
      </div>
    );
  }

  return (
    <motion.div
      className="submit-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="page-header">
        <h1>Validate New Startup Idea</h1>
        <p>Submit a concept to generate its relational 7D score, 66k ML prediction, sector benchmarks, and Gemini 3.6 audit</p>
      </div>

      {/* Quick Presets */}
      <div style={{ marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Quick Presets:</span>
        {EXAMPLE_PROMPTS.map((ex) => (
          <button
            key={ex.label}
            type="button"
            className="keyword-pill"
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setIdea(ex.text);
              setCategory(ex.category);
              setError('');
            }}
          >
            {ex.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="glass-card submit-card">
        <div className="form-group">
          <label htmlFor="idea-description" className="form-label">
            Startup Idea Description <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="idea-description"
            className="textarea"
            placeholder="Describe the problem, target customers, core technology/differentiation, monetization model, and MVP/GTM plan..."
            rows={7}
            value={idea}
            onChange={(e) => {
              setIdea(e.target.value);
              if (error) setError('');
            }}
            aria-describedby="idea-readiness-help"
            aria-invalid={Boolean(error)}
            required
          />
          <div id="idea-readiness-help" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem', fontSize: '0.8rem' }}>
            <span style={{ color: readiness.color, fontWeight: 600 }}>
              Input Clarity: {readiness.label}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>
              {readiness.words} words · {idea.length} chars
            </span>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="idea-category" className="form-label">
            Sector / Category
          </label>
          <select
            id="idea-category"
            className="select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              padding: '0.75rem 1rem',
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.35)',
              borderRadius: 'var(--radius-md)',
              color: '#fda4af',
              fontSize: '0.88rem',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        <div className="submit-actions">
          <AnimatedButton type="submit" disabled={loading}>
            Run Full Analysis
          </AnimatedButton>
          <AnimatedButton
            type="button"
            variant="secondary"
            onClick={() => {
              setIdea('');
              setCategory('Auto-Detect (Recommended)');
              setError('');
            }}
          >
            Clear
          </AnimatedButton>
        </div>
      </form>
    </motion.div>
  );
}
