import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useActiveIdea } from '../context/IdeaContext';
import { chatAboutIdea } from '../services/api';
import FormattedText from '../components/FormattedText';

function buildWelcomeMessage(idea, score, ml, sector) {
  return (
    `Welcome to the **IdeaScope AI Advisor**.\n\n` +
    `I have loaded the report for **"${idea.title || idea.description?.slice(0, 60) || 'Your Startup Idea'}"**:\n` +
    `• Idea Strength Score: **${score ?? '—'}/10**\n` +
    `• Historical Success Outlook: **${ml.ml_success_probability ?? '—'}%**\n` +
    `• Industry Group: **${sector || 'General'}** (${ml.sector_sample_size || '—'} real startups · Median funding $${(ml.sector_quartiles?.median || 350000).toLocaleString()})\n\n` +
    `Ask me how to strengthen your idea, lower business risks, compare similar startups, or craft an investor pitch.`
  );
}

export default function CopilotPage() {
  const { activeIdea } = useActiveIdea();
  const idea = activeIdea.idea || {};
  const detailed = activeIdea.detailed_analysis || {};
  const ml = activeIdea.ml_prediction || {};
  const sector = activeIdea.detected_sector || idea.category || 'General';

  const ideaContext = {
    idea_text: idea.title || idea.description,
    score: activeIdea.score,
    ml_success_probability: ml.ml_success_probability,
    sector,
    sector_success_rate: ml.sector_success_rate,
    sector_sample_size: ml.sector_sample_size,
    median_funding: ml.sector_quartiles?.median,
    historical_comparables: ml.historical_comparables,
    innovation: detailed.innovation,
    market_demand: detailed.market_demand,
    strengths: detailed.strengths,
    weaknesses: detailed.weaknesses,
  };

  const [messages, setMessages] = useState([
    { sender: 'copilot', text: buildWelcomeMessage(idea, activeIdea.score, ml, sector) },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [llmBadge, setLlmBadge] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setMessages([{ sender: 'copilot', text: buildWelcomeMessage(idea, activeIdea.score, ml, sector) }]);
  }, [idea.id, idea.title, activeIdea.score]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim() || loading) return;

    const userMsg = { sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const res = await chatAboutIdea(ideaContext, messages, text);
      const reply = res.data?.reply || 'Analyzed based on your idea metrics and startup history.';
      const meta = res.data?.llm_meta;
      if (meta) {
        setLlmBadge(
          meta.mode === 'live_llm'
            ? `Live AI Advisor Connected`
            : 'Using Built-in Data Summary (Connect an AI key for live advisor)'
        );
      }
      setMessages((prev) => [...prev, { sender: 'copilot', text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'copilot', text: 'Could not reach the server. Please make sure the app backend is running.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const promptStarters = [
    'Write a short investor elevator pitch',
    'How can I improve my success outlook?',
    'Compare my idea to similar startups',
    'Create a 12-month launch plan',
  ];

  return (
    <motion.div
      className="copilot-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100dvh - 190px)' }}
    >
      <div
        style={{
          paddingBottom: '1rem',
          marginBottom: '1rem',
          borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            AI Startup Advisor
          </h1>
          <span style={{ fontSize: '0.8rem', color: '#06b6d4' }}>
            {llmBadge || 'Answers based on your stored startup datasets, market trends & connected AI key'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Link to="/settings" className="btn btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}>
            AI Key Setup
          </Link>
          <Link to="/datasets" className="btn btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.78rem' }}>
            Your Datasets
          </Link>
        </div>
      </div>

      {/* Wrapping Quick Prompt Starters */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {promptStarters.map((ps) => (
          <button
            key={ps}
            type="button"
            onClick={() => handleSend(ps)}
            className="keyword-pill"
            style={{ cursor: 'pointer', fontSize: '0.78rem' }}
          >
            {ps}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div
        style={{
          flex: 1,
          minHeight: '360px',
          maxHeight: '56dvh',
          overflowY: 'auto',
          padding: '1.25rem',
          background: 'rgba(11, 19, 41, 0.72)',
          border: '1px solid rgba(148, 163, 184, 0.14)',
          borderRadius: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          marginBottom: '1rem',
        }}
      >
        {messages.map((m, idx) => (
          <div
            key={idx}
            style={{
              alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '84%',
              padding: '0.95rem 1.2rem',
              borderRadius: m.sender === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
              background: m.sender === 'user' ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(30, 41, 59, 0.95)',
              color: '#f8fafc',
              fontSize: '0.91rem',
              lineHeight: 1.6,
              border: m.sender === 'copilot' ? '1px solid rgba(6, 182, 212, 0.25)' : 'none',
            }}
          >
            {m.sender === 'copilot' ? <FormattedText text={m.text} /> : m.text}
          </div>
        ))}

        {loading && (
          <div
            role="status"
            style={{
              alignSelf: 'flex-start',
              padding: '0.75rem 1.2rem',
              borderRadius: '16px',
              background: 'rgba(30, 41, 59, 0.95)',
              color: '#06b6d4',
              fontSize: '0.86rem',
              border: '1px solid rgba(6, 182, 212, 0.25)',
            }}
          >
            Reviewing your idea data and writing advice...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        style={{ display: 'flex', gap: '0.75rem' }}
      >
        <label htmlFor="copilot-studio-input" className="visually-hidden">
          Ask your AI Startup Advisor
        </label>
        <input
          id="copilot-studio-input"
          type="text"
          className="input"
          placeholder="Ask a business or strategy question about this idea..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              handleSend();
            }
          }}
          disabled={loading}
          style={{ flex: 1, minHeight: '48px' }}
        />
        <button
          type="submit"
          disabled={loading || !inputValue.trim()}
          className="btn btn-primary"
          style={{ padding: '0.85rem 1.6rem', minHeight: '48px' }}
        >
          Send
        </button>
      </form>
    </motion.div>
  );
}