import axios from 'axios';

export const LLM_STORAGE_KEY = 'ideascope_llm_config';

export function getStoredLlmConfig() {
  try {
    const raw = localStorage.getItem(LLM_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function setStoredLlmConfig(cfg) {
  try {
    if (!cfg || !cfg.api_key) {
      localStorage.removeItem(LLM_STORAGE_KEY);
    } else {
      localStorage.setItem(LLM_STORAGE_KEY, JSON.stringify(cfg));
    }
  } catch {
    // ignore storage errors
  }
}

// Use relative URLs — Vite dev server proxies /api to Flask backend.
// In production, Flask serves the built frontend directly from the same origin.
const API = axios.create({
  baseURL: '',
  timeout: 60000,
});

API.interceptors.request.use((config) => {
  const llm = getStoredLlmConfig();
  if (llm?.api_key) config.headers['X-LLM-Api-Key'] = llm.api_key;
  if (llm?.model) config.headers['X-LLM-Model'] = llm.model;
  if (llm?.provider) config.headers['X-LLM-Provider'] = llm.provider;
  if (llm?.base_url) config.headers['X-LLM-Base-Url'] = llm.base_url;
  return config;
});

export const analyzeIdea = (idea, category) => {
  return API.post('/api/idea/analyze', { idea, category });
};

export const getHistory = () => {
  return API.get('/api/idea/history');
};

export const getIdeaReport = (reportId) => {
  return API.get(`/api/idea/${reportId}`);
};

export const getDashboardInsights = () => {
  return API.get('/api/dashboard/insights');
};

export const getMarketSummary = () => {
  return API.get('/api/market/summary');
};

export const chatAboutIdea = (context, history, message) => {
  return API.post('/api/idea/chat', { context, history, message });
};

export const submitIdeaFeedback = (idea, category, status) => {
  return API.post('/api/idea/train-feedback', { idea, category, status });
};

export const getDatasets = () => {
  return API.get('/api/idea/datasets');
};

export const uploadDatasetCsv = (name, csvContent) => {
  return API.post('/api/idea/datasets/upload', { name, csv_content: csvContent });
};

export const uploadDatasetFile = (file, name) => {
  const form = new FormData();
  form.append('file', file);
  if (name) form.append('name', name);
  return API.post('/api/idea/datasets/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const retrainMlModel = () => {
  return API.post('/api/idea/datasets/retrain', {}, { timeout: 180000 });
};

export const getLlmConfig = () => {
  return API.get('/api/idea/llm-config');
};

export const saveLlmConfig = (payload) => {
  return API.post('/api/idea/llm-config', payload);
};

export const testLlmConnection = (payload = {}) => {
  return API.post('/api/idea/llm-test', payload);
};

export default API;
