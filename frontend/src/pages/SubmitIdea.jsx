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
    label: 'FinTech Compliance Assistant',
    category: 'FinTech',
    text: 'A smart compliance assistant for small financial companies that monitors daily transactions, flags rule gaps automatically, and charges a monthly subscription fee.',
  },
  {
    label: 'Home Health Monitoring',
    category: 'HealthTech',
    text: 'A remote patient care service using wearable health trackers to alert clinics early when cardiac patients need follow-up, helping hospitals reduce repeat visits.',
  },
  {
    label: 'Solar Warehouse Savings',
    category: 'GreenTech',
    text: 'A clean energy management service that helps warehouses pair rooftop solar panels with battery storage to cut peak electricity bills.',
  },
];

function getReadinessLabel(text) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  if (words === 0) return { label: 'Waiting for your idea', color: '#64748b', words: 0 };
  if (words < 8) return { label: 'Too brief — add who it helps & how it works', color: '#ef4444', words };
  if (words < 25) return { label: 'Basic — add pricing or what makes it unique', color: '#f59e0b', words };
  if (words < 80) return { label: 'Good Detail', color: '#3b82f6', words };
  return { label: 'Detailed Business Pitch', color: '#10b981', words };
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
      setError('Please describe your startup idea first.');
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
      setError('Could not complete analysis right now. Please try again in a moment.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: '1rem' }}>
        <Loader text="Evaluating your idea against 66,000+ startups and real market trends..." />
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
        <p>Describe your business concept to receive a strength score, industry benchmarks, similar startups, and an action plan</p>
      </div>

      {/* Quick Presets */}
      <div style={{ marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Try an Example:</span>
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
            Describe Your Startup Idea <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="idea-description"
            className="textarea"
            placeholder="What problem do you solve, who are your customers, how do you earn revenue, and what is your launch plan?"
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
              Pitch Clarity: {readiness.label}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>
              {readiness.words} words · {idea.length} characters
            </span>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="idea-category" className="form-label">
            Industry / Category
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
            Analyze My Idea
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
