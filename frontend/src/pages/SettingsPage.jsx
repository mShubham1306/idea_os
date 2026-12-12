import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  getDashboardInsights,
  getMarketSummary,
  getLlmConfig,
  saveLlmConfig,
  testLlmConnection,
  getStoredLlmConfig,
  setStoredLlmConfig,
} from '../services/api';
import { useActiveIdea } from '../context/IdeaContext';
import { IconShieldCheck, IconSettings } from '../components/Icons';

const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'];
const OPENAI_MODELS = ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'];

export default function SettingsPage() {
  const { resetToDemo } = useActiveIdea();
  const localCfg = getStoredLlmConfig();

  const [provider, setProvider] = useState(localCfg.provider || 'gemini');
  const [apiKey, setApiKey] = useState(localCfg.api_key || '');
  const [model, setModel] = useState(localCfg.model || 'gemini-3.5-flash-lite');
  const [baseUrl, setBaseUrl] = useState(localCfg.base_url || '');
  const [showKey, setShowKey] = useState(false);

  const [serverLlm, setServerLlm] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [marketTickers, setMarketTickers] = useState(14);
  const [savedIdeas, setSavedIdeas] = useState(0);

  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [cleared, setCleared] = useState(false);

  const loadStatus = async () => {
    const [dashRes, mktRes, llmRes] = await Promise.allSettled([
      getDashboardInsights(),
      getMarketSummary(),
      getLlmConfig(),
    ]);
    if (dashRes.status === 'fulfilled' && mktRes.status === 'fulfilled') {
      setBackendStatus('connected');
      setSavedIdeas(dashRes.value?.data?.total_ideas ?? 0);
      setMarketTickers(mktRes.value?.data?.total_tickers ?? 14);
    } else {
      setBackendStatus('offline');
    }
    if (llmRes.status === 'fulfilled' && llmRes.value?.data) {
      setServerLlm(llmRes.value.data);
      if (!localCfg.model && llmRes.value.data.model) {
        setModel(llmRes.value.data.model);
      }
      if (!localCfg.provider && llmRes.value.data.provider) {
        setProvider(llmRes.value.data.provider);
      }
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleSaveKey = async (e) => {
    e.preventDefault();
    setSaving(true);
    setTestResult(null);
    const cfg = {
      provider,
      api_key: apiKey.trim(),
      model: model.trim(),
      base_url: baseUrl.trim(),
    };
    setStoredLlmConfig(cfg);
    try {
      const res = await saveLlmConfig(cfg);
      setServerLlm(res.data);
      setTestResult({
        ok: true,
        message: 'Your AI key and model preferences are saved and ready.',
      });
    } catch {
      setTestResult({
        ok: true,
        message: 'Your AI key is saved for this browser session.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testLlmConnection({
        provider,
        api_key: apiKey.trim(),
        model: model.trim(),
        base_url: baseUrl.trim(),
      });
      const d = res.data;
      if (d?.ok) {
        setTestResult({
          ok: true,
          message: `Connection verified! Your AI advisor is live and ready to answer questions.`,
        });
      } else {
        setTestResult({
          ok: false,
          message: `Could not connect with this key or model (${d?.model || model}). Please double-check your key or pick another model.`,
        });
      }
    } catch {
      setTestResult({ ok: false, message: 'Could not reach the server to test your connection.' });
    } finally {
      setTesting(false);
    }
  };

  const handleClearLlm = async () => {
    setStoredLlmConfig(null);
    setApiKey('');
    setBaseUrl('');
    try {
      const res = await saveLlmConfig({ clear: true });
      setServerLlm(res.data);
    } catch {
      // ignore
    }
    setTestResult({ ok: true, message: 'Custom AI key removed. Reverted to workspace default.' });
  };

  const handleClearSession = () => {
    resetToDemo();
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  };

  const suggestedModels = provider === 'gemini' ? GEMINI_MODELS : OPENAI_MODELS;

  return (
    <motion.div
      className="settings-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ paddingBottom: '3rem' }}
    >
      <div style={{ marginBottom: '1.75rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 0.35rem 0' }}>
            AI Key &amp; Workspace Setup
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
            Connect your own AI key so IdeaScope can write deeper business reports and answer questions in the AI Advisor.
          </p>
        </div>
        <Link to="/datasets" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}>
          Manage Your Datasets
        </Link>
      </div>

      {/* Custom AI Key & Model Form */}
      <div className="workspace-surface" style={{ marginBottom: '1.5rem', borderColor: 'rgba(6, 182, 212, 0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <IconShieldCheck size={19} />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
              Connect Your AI Assistant Key
            </h2>
          </div>
          <span
            className="rel-pill"
            style={{
              background: serverLlm?.configured ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.16)',
              color: serverLlm?.configured ? '#34d399' : '#fbbf24',
            }}
          >
            {serverLlm?.configured ? `Key Saved (${serverLlm.masked_key})` : 'Using Standard Data Mode'}
          </span>
        </div>

        <form onSubmit={handleSaveKey} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="workspace-grid-2">
            <div>
              <label htmlFor="llm-provider" className="form-label">AI Service</label>
              <select
                id="llm-provider"
                className="select"
                value={provider}
                onChange={(e) => {
                  const p = e.target.value;
                  setProvider(p);
                  setModel(p === 'gemini' ? 'gemini-3.5-flash-lite' : 'gpt-4o-mini');
                }}
              >
                <option value="gemini">Google Gemini</option>
                <option value="openai">OpenAI / Compatible</option>
              </select>
            </div>

            <div>
              <label htmlFor="llm-model" className="form-label">AI Model</label>
              <input
                id="llm-model"
                type="text"
                className="input"
                list="llm-model-suggestions"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={provider === 'gemini' ? 'gemini-3.5-flash-lite' : 'gpt-4o-mini'}
              />
              <datalist id="llm-model-suggestions">
                {suggestedModels.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="workspace-grid-2">
            <div>
              <label htmlFor="llm-api-key" className="form-label">Your API Key</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  id="llm-api-key"
                  type={showKey ? 'text' : 'password'}
                  className="input"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Paste your API key here..."
                  autoComplete="off"
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}
                  onClick={() => setShowKey((s) => !s)}
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {provider === 'openai' && (
              <div>
                <label htmlFor="llm-base-url" className="form-label">Custom Service Address (optional)</label>
                <input
                  id="llm-base-url"
                  type="url"
                  className="input"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button type="submit" disabled={saving} className="btn btn-primary" style={{ padding: '0.65rem 1.25rem' }}>
              {saving ? 'Saving...' : 'Save AI Key'}
            </button>
            <button type="button" disabled={testing} onClick={handleTest} className="btn btn-secondary" style={{ padding: '0.65rem 1.25rem' }}>
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
            <button type="button" onClick={handleClearLlm} className="btn btn-secondary" style={{ padding: '0.65rem 1rem' }}>
              Remove Custom Key
            </button>
          </div>

          {testResult && (
            <div
              role="status"
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '10px',
                background: testResult.ok ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)',
                border: `1px solid ${testResult.ok ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.35)'}`,
                color: testResult.ok ? '#6ee7b7' : '#fda4af',
                fontSize: '0.85rem',
              }}
            >
              {testResult.message}
            </div>
          )}
        </form>
      </div>

      {/* Workspace Summary Cards */}
      <div className="workspace-grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="workspace-surface">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <IconSettings size={17} />
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>Workspace Status</h2>
            </div>
            <span className="rel-pill" style={{ background: backendStatus === 'connected' ? 'rgba(16, 185, 129, 0.18)' : 'rgba(245, 158, 11, 0.18)', color: backendStatus === 'connected' ? '#34d399' : '#fbbf24' }}>
              {backendStatus === 'connected' ? 'Online & Ready' : backendStatus === 'checking' ? 'Checking...' : 'Offline'}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Selected AI Service</span>
              <span style={{ color: '#38bdf8', fontWeight: 600 }}>{(serverLlm?.provider || provider) === 'gemini' ? 'Google Gemini' : 'OpenAI / Compatible'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Selected Model</span>
              <span style={{ color: '#06b6d4', fontWeight: 600 }}>{serverLlm?.model || model}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Saved Ideas / Market Leaders</span>
              <span className="tabular-nums" style={{ color: '#f8fafc', fontWeight: 600 }}>{savedIdeas} Ideas · {marketTickers} Companies</span>
            </div>
          </div>
        </div>

        <div className="workspace-surface">
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.45rem' }}>
            Sample Reset
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem' }}>
            Clear your currently selected idea in this browser and switch back to the built-in sample idea.
          </p>
          <button type="button" onClick={handleClearSession} className="btn btn-secondary" style={{ padding: '0.55rem 1.15rem', fontSize: '0.85rem' }}>
            Reset to Sample Idea
          </button>
          {cleared && (
            <span role="status" style={{ marginLeft: '1rem', color: '#10b981', fontSize: '0.85rem', fontWeight: 600 }}>
              Reset complete!
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}