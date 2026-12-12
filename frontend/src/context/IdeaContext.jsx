import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getHistory, getIdeaReport } from '../services/api';

const IdeaContext = createContext(null);

export const DEFAULT_DEMO_IDEA = {
  isDemo: true,
  idea: {
    id: null,
    title: 'Automated Hygienic QSR Street-Food Chain',
    description:
      'A tech-enabled hygienic quick-service restaurant chain featuring automated dispensing, IoT inventory tracking, and standardized franchise operations.',
    category: 'FoodTech',
  },
  report: {
    id: null,
    keywords: 'automated,hygienic,franchise,inventory,qsr,foodtech',
  },
  score: 6.8,
  idea_quality: 'Good',
  detected_sector: 'FoodTech',
  related_sectors: ['FoodTech', 'E-Commerce', 'Logistics'],
  sentiment: 'positive',
  ranked_keywords: [
    { keyword: 'automated', rank: 1 },
    { keyword: 'franchise', rank: 2 },
    { keyword: 'inventory', rank: 3 },
    { keyword: 'hygienic', rank: 4 },
    { keyword: 'foodtech', rank: 5 },
  ],
  summary:
    'The concept demonstrates strong consumer demand and franchise scalability. Automating dispensing addresses hygiene concerns while standardized supply packs protect unit margins.',
  score_components: {
    keyword_diversity: 1.25,
    description_quality: 1.2,
    market_signals: 1.0,
    innovation: 1.05,
    feasibility: 0.75,
    market_alignment: 0.95,
    market_trend: 0.6,
  },
  scoring_explanations: {
    keyword_diversity: 'Found 6 unique domain keywords covering operations, tech, and distribution.',
    description_quality: 'Clear multi-clause concept outlining mechanism and franchise model.',
    market_signals: 'Includes franchise, unit operations, and customer demand signals.',
    innovation: 'Automation and IoT inventory tracking differentiate from unorganized peers.',
    feasibility: 'Standardized SOPs and modular hardware enable repeatable rollout.',
    market_alignment: 'Mapped to FoodTech & Logistics benchmarks from tracked market data.',
    market_trend: 'Positive momentum across logistics and automated retail benchmarks.',
  },
  dimension_info: {
    keyword_diversity: { icon: '🔑', title: 'Keyword Diversity', what: 'Unique meaningful concepts present in the pitch.' },
    description_quality: { icon: '📝', title: 'Description Quality', what: 'Clarity, structure, and depth of explanation.' },
    market_signals: { icon: '📊', title: 'Market Signals', what: 'Presence of revenue, customer, and GTM terminology.' },
    innovation: { icon: '💡', title: 'Innovation Score', what: 'Technology differentiation and defensibility signals.' },
    feasibility: { icon: '⚙️', title: 'Feasibility', what: 'Execution readiness, MVP, and operational markers.' },
    market_alignment: { icon: '🎯', title: 'Market Alignment', what: 'Alignment with real tracked sector health scores.' },
    market_trend: { icon: '📈', title: 'Market Trend Bonus', what: 'Momentum bonus from tracked stock performance.' },
  },
  improvement_tips: [
    'Include expected customer acquisition costs, payback time, and kiosk setup costs to make your plan stronger.',
    'Outline a 2-location pilot timeline before scaling franchise licensing.',
  ],
  detailed_analysis: {
    innovation: 72,
    market_demand: 82,
    scalability: 76,
    risk_level: 'Medium',
    idea_clarity: 'High',
    target_audience: 'Urban youth, commuters, and hygiene-conscious quick-service diners',
    monetization: 'Direct kiosk sales, franchise licensing fees, and central ingredient supply',
    competitive_advantage: 'Automated hygienic dispensing hardware and standardized central kitchen supply',
    strengths: [
      'Large recurring daily demand with strong per-cup margins (65–75%)',
      'Automated dispensing directly solves hygiene trust barriers',
      'Repeatable kiosk footprint suited for franchise expansion',
    ],
    weaknesses: [
      'Upfront kiosk build and prime retail leasing setup costs',
      'Maintaining consistent taste across franchise locations requires clear operating checklists',
      'Price competition from low-overhead street vendors',
    ],
    recommendations: [
      'Pilot 2 modular kiosks in high-footfall transit/campus hubs before franchising',
      'Use revenue-share kiosk leases to minimize fixed rent exposure',
      'Centralize spice & base production in a single kitchen for consistent quality',
    ],
  },
  ml_prediction: {
    ml_success_probability: 64.2,
    risk_index: 'Moderate Risk (Typical Growth Curve)',
    matched_sector: 'FoodTech',
    sector_success_rate: 51.4,
    sector_sample_size: 2150,
    estimated_funding_usd: 650000,
    sector_quartiles: {
      p25: 75000,
      median: 450000,
      p75: 2200000,
      p90: 8500000,
    },
    histogram_distribution: [
      { label: '< $50K', count: 520 },
      { label: '$50K - $250K', count: 440 },
      { label: '$250K - $1M', count: 390 },
      { label: '$1M - $5M', count: 280 },
      { label: '$5M - $20M', count: 140 },
      { label: '> $20M', count: 60 },
    ],
    historical_comparables: {
      success: [
        { name: 'Chai Point', funding_numeric: 54000000, status: 'operating' },
        { name: 'Chaayos', funding_numeric: 85000000, status: 'operating' },
        { name: 'Faasos (Rebel Foods)', funding_numeric: 500000000, status: 'operating' },
      ],
      cautionary: [
        { name: 'Samosa On Wheels', funding_numeric: 80000, status: 'closed' },
        { name: 'StreetBites Tech', funding_numeric: 120000, status: 'closed' },
      ],
    },
    driving_factors: {
      positives: ['Strong demand in quick-service food brands', 'Automation helps keep staffing costs predictable'],
      cautions: ['Upfront kiosk setup costs require careful payback planning'],
    },
    model_info: {
      algorithm: 'Startup Pattern Engine',
      dataset_records: 66368,
      validation_roc_auc: 0.7536,
      validation_accuracy: 68.88,
    },
  },
  gemini_audit: {
    audit_verdict: 'Verified & High Accuracy',
    accuracy_confidence: 91,
    statistical_alignment: 'High',
    audit_summary:
      'The 64.2% success outlook matches strong everyday customer demand balanced against the cost of expanding physical kiosks. Automation helps protect your margins.',
    reconciliation_notes: [
      'Retail food models face early setup costs but reach steady store profits quickly once daily footfall is proven',
      'Automated dispensing reduces staff turnover and food safety risks',
      'Consistent local flavors and reliable ingredient supply help retain repeat buyers across cities',
    ],
    actionable_enhancements: [
      'Structure prime kiosk locations on revenue-share leases rather than high fixed rent',
      'Add mobile pre-order & QR pickup to lift peak-hour throughput',
      'Document and protect proprietary dispensing hardware mechanisms',
    ],
  },
  score_breakdown: [
    '6 keywords → +1.25',
    '24 words, 2 sentences → +1.20',
    '5 market signals → +1.00',
    '3 innovation signals → +1.05',
    '3 feasibility signals → +0.75',
    'Market alignment (FoodTech) → +0.95',
    'Market trend bonus → +0.60',
  ],
};

export function IdeaProvider({ children }) {
  const [activeIdea, setActiveIdeaState] = useState(() => {
    try {
      const saved = localStorage.getItem('ideaos_active_idea');
      return saved ? JSON.parse(saved) : DEFAULT_DEMO_IDEA;
    } catch {
      return DEFAULT_DEMO_IDEA;
    }
  });
  const [historyList, setHistoryList] = useState([]);
  const [loadingIdea, setLoadingIdea] = useState(false);

  const refreshHistory = useCallback(async () => {
    try {
      const res = await getHistory();
      if (Array.isArray(res.data)) {
        setHistoryList(res.data);
      }
    } catch {
      // keep empty list when offline
    }
  }, []);

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  const setActiveIdea = (data) => {
    if (data) {
      setActiveIdeaState(data);
      try {
        localStorage.setItem('ideaos_active_idea', JSON.stringify(data));
      } catch (e) {
        console.error('Could not save active idea to localStorage', e);
      }
    }
  };

  const selectIdeaById = async (reportId) => {
    if (!reportId) return null;
    setLoadingIdea(true);
    try {
      const res = await getIdeaReport(reportId);
      if (res.data && res.data.idea) {
        setActiveIdea(res.data);
        return res.data;
      }
    } catch (e) {
      console.error('Failed to load idea report:', e);
    } finally {
      setLoadingIdea(false);
    }
    return null;
  };

  const resetToDemo = () => {
    localStorage.removeItem('ideaos_active_idea');
    setActiveIdeaState(DEFAULT_DEMO_IDEA);
  };

  return (
    <IdeaContext.Provider
      value={{
        activeIdea,
        setActiveIdea,
        historyList,
        refreshHistory,
        selectIdeaById,
        loadingIdea,
        resetToDemo,
      }}
    >
      {children}
    </IdeaContext.Provider>
  );
}

export function useActiveIdea() {
  const ctx = useContext(IdeaContext);
  if (!ctx) {
    throw new Error('useActiveIdea must be used within an IdeaProvider');
  }
  return ctx;
}