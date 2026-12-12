import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Line, Doughnut } from 'react-chartjs-2';
import DashboardCard from '../components/DashboardCard';
import ChartBox from '../components/ChartBox';
import Loader from '../components/Loader';
import { IconSpark, IconTarget, IconLayers, IconTrendingUp } from '../components/Icons';
import { getDashboardInsights, getHistory, getMarketSummary } from '../services/api';
import { useActiveIdea } from '../context/IdeaContext';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const doughnutColors = [
  '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#64748b',
];

function Dashboard() {
  const navigate = useNavigate();
  const { selectIdeaById, loadingIdea } = useActiveIdea();
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [market, setMarket] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, historyRes, marketRes] = await Promise.allSettled([
          getDashboardInsights(),
          getHistory(),
          getMarketSummary(),
        ]);

        if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
          setStats(statsRes.value.data);
        } else {
          setStats({
            total_ideas: 0,
            average_score: 0,
            top_category: null,
            top_keywords: [],
            history: [],
            category_distribution: [],
          });
        }

        if (historyRes.status === 'fulfilled' && Array.isArray(historyRes.value?.data)) {
          setHistory(historyRes.value.data);
        }

        if (marketRes.status === 'fulfilled' && marketRes.value?.data) {
          setMarket(marketRes.value.data);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleOpenIdea = async (reportId) => {
    const loaded = await selectIdeaById(reportId);
    if (loaded) {
      navigate('/analysis');
    }
  };

  if (loading) return <Loader text="Loading IdeaScope portfolio..." />;

  const lineData = {
    labels: (stats?.history || []).map((h) => {
      const d = new Date(h.date);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }),
    datasets: [
      {
        label: 'Avg Score',
        data: (stats?.history || []).map((h) => h.avg_score),
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.14)',
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: 'rgba(56, 189, 248, 0.25)',
        borderWidth: 1,
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        padding: 10,
      },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
      y: { min: 0, max: 10, grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
    },
  };

  const catDist = stats?.category_distribution || [];
  const doughnutData = {
    labels: catDist.map((c) => c.category),
    datasets: [
      {
        data: catDist.map((c) => c.count),
        backgroundColor: doughnutColors.slice(0, catDist.length),
        borderWidth: 0,
        hoverOffset: 6,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#94a3b8', font: { size: 11 }, padding: 14, usePointStyle: true, pointStyleWidth: 8 },
      },
    },
  };

  const topCat = stats?.top_category;
  const topCategoryName = Array.isArray(topCat) ? topCat[0] : topCat || 'N/A';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>Portfolio Dashboard</h1>
          <p>Overview of saved startup evaluations, category coverage, and live market health</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to="/history" className="btn btn-secondary" style={{ padding: '0.55rem 1rem', fontSize: '0.84rem' }}>
            Idea Registry
          </Link>
          <Link to="/submit" className="btn btn-primary" style={{ padding: '0.55rem 1rem', fontSize: '0.84rem' }}>
            + Validate New Idea
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stat-grid" style={{ marginBottom: '2rem' }}>
        <DashboardCard title="Evaluated Ideas" value={stats?.total_ideas ?? 0} icon={<IconSpark size={20} />} iconColor="blue" />
        <DashboardCard title="Portfolio Avg Score" value={`${stats?.average_score ?? 0}/10`} icon={<IconTarget size={20} />} iconColor="orange" />
        <DashboardCard title="Top Sector" value={topCategoryName} icon={<IconLayers size={20} />} iconColor="purple" />
        <DashboardCard
          title="Market Health Index"
          value={market?.overall_health != null ? `${market.overall_health}/100` : '66k ML'}
          icon={<IconTrendingUp size={20} />}
          iconColor="green"
        />
      </div>

      {/* Charts */}
      <div className="chart-grid" style={{ marginBottom: '2rem' }}>
        <ChartBox title="Score Trend (Last 7 Days)">
          <Line data={lineData} options={lineOptions} />
        </ChartBox>
        <ChartBox title="Ideas by Sector">
          {catDist.length > 0 ? (
            <div style={{ maxWidth: 280, margin: '0 auto' }}>
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No categorized ideas yet.</p>
          )}
        </ChartBox>
      </div>

      {/* Relational Recent Ideas Table */}
      <div className="workspace-surface" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Recent Evaluated Ideas</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
              Click any idea to load its 7D scores, 66k ML cohort, Gemini audit, and Copilot context
            </p>
          </div>
          <Link to="/history" style={{ fontSize: '0.82rem', fontWeight: 600, color: '#38bdf8' }}>
            View All ({history.length}) →
          </Link>
        </div>

        {history.length === 0 ? (
          <div style={{ padding: '1.5rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No ideas stored in database yet. <Link to="/submit" style={{ color: '#38bdf8' }}>Submit your first startup idea</Link>.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <caption className="visually-hidden">Recent evaluated startup ideas</caption>
              <thead>
                <tr>
                  <th scope="col">Idea</th>
                  <th scope="col">Sector</th>
                  <th scope="col">Score</th>
                  <th scope="col">Date</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 6).map((item) => (
                  <tr
                    key={item.id}
                    className="clickable-row"
                    onClick={() => handleOpenIdea(item.id)}
                  >
                    <td style={{ maxWidth: 380 }}>
                      <div style={{ fontWeight: 600, color: '#f8fafc' }}>{item.title || item.idea?.slice(0, 60)}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {item.idea?.slice(0, 85)}{(item.idea?.length || 0) > 85 ? '...' : ''}
                      </div>
                    </td>
                    <td>
                      <span className="keyword-pill">{item.category || 'General'}</span>
                    </td>
                    <td>
                      <span className={`score-badge ${item.score >= 8 ? 'high' : item.score >= 5 ? 'medium' : 'low'}`}>
                        {item.score}/10
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>{item.date}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
                        disabled={loadingIdea}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenIdea(item.id);
                        }}
                      >
                        Open Graph
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Top Keywords */}
      {stats?.top_keywords && stats.top_keywords.length > 0 && (
        <ChartBox title="Top Extracted Portfolio Keywords">
          <div className="keyword-pills">
            {stats.top_keywords.map(([kw, count]) => (
              <span key={kw} className="keyword-pill">{kw} ({count})</span>
            ))}
          </div>
        </ChartBox>
      )}
    </motion.div>
  );
}

export default Dashboard;