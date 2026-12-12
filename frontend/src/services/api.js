import axios from 'axios';

// Use relative URLs — Vite dev server proxies /api to Flask backend.
// In production, Flask serves the built frontend directly from the same origin.
const API = axios.create({
  baseURL: '',
  timeout: 60000,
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

export default API;
