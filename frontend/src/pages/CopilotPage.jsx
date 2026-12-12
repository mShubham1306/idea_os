import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useActiveIdea } from '../context/IdeaContext';
import { chatAboutIdea } from '../services/api';

function buildWelcomeMessage(idea, score, ml, sector) {
  return `Welcome to IdeaScope Copilot Studio (Gemini 3.6 Flash).\n\nActive context loaded for "${idea.title || idea.description?.slice(0, 60) || 'Active Concept'}":\n• 7D Viability Score: ${score ?? '—'}/10\n• 66k ML Success Probability: ${ml.ml_success_probability ?? '—'}%\n• Sector: ${sector || 'General'}\n\nAsk about GTM strategy, raising ML viability, unit economics, or investor pitch framing.`;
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
  const messagesEndRef = useRef(null);

  // Sync Copilot conversation context whenever the active idea changes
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
      const reply = res.data?.reply || 'Analyzed based on active sector and scoring metrics. How would you like to proceed?';
      setMessages((prev) => [...prev, { sender: 'copilot', text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'copilot', text: 'Network connection error. Please ensure the Flask backend server is running.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const promptStarters = [
    'Draft an elevator pitch for seed investors',
    'How can I raise my ML success probability?',
    'What are the top execution & market risks?',
    'Suggest a 12-month MVP & GTM roadmap',
  ];

  return (
    <motion.div
      className="copilot-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ display: 'flex', flexDirection: 'column', height: 'calc(100dvh - 150px)' }}
    >
      <div
        style={{
          paddingBottom: '1rem',
          marginBottom: '1rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            IdeaScope Copilot Studio
          </h1>
          <span style={{ fontSize: '0.8rem', color: '#06b6d4' }}>
            Gemini 3.6 Flash · Grounded in active idea scores &amp; 66,368-startup benchmarks
          </span>
        </div>

        <div className="rel-pill rel-pill-sector">
          Active: {idea.title || 'Startup Concept'}
        </div>
      </div>

      {/* Quick Prompt Starters */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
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
          overflowY: 'auto',
          padding: '1.25rem',
          background: 'rgba(11, 19, 41, 0.72)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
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
              maxWidth: '82%',
              padding: '0.9rem 1.2rem',
              borderRadius: m.sender === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              background: m.sender === 'user' ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(30, 41, 59, 0.95)',
              color: '#f8fafc',
              fontSize: '0.92rem',
              lineHeight: 1.6,
              border: m.sender === 'copilot' ? '1px solid rgba(6, 182, 212, 0.25)' : 'none',
              whiteSpace: 'pre-line',
            }}
          >
            {m.text}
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
            Gemini 3.6 Flash is analyzing your query...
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
          Ask Idea_OS Copilot a question
        </label>
        <input
          id="copilot-studio-input"
          type="text"
          className="input"
          placeholder="Ask a strategic venture question about this idea..."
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