import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bar } from 'react-chartjs-2';
import ChartBox from '../components/ChartBox';
import Loader from '../components/Loader';
import { getDashboardInsights, getMarketSummary } from '../services/api';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const barColors = [
  '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#64748b',
];

function Insights() {
  const [data, setData] = useState(null);
  const [market, setMarket] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, mktRes] = await Promise.allSettled([
          getDashboardInsights(),
          getMarketSummary(),
        ]);
        if (dashRes.status === 'fulfilled' && dashRes.value?.data) {
          setData(dashRes.value.data);
        }
        if (mktRes.status === 'fulfilled' && mktRes.value?.data) {
          setMarket(mktRes.value.data);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader text="Loading industry market trends..." />;

  const catDist = data?.category_distribution || [];
  const topKw = data?.top_keywords || [];
  const sectors = market?.sectors ? Object.entries(market.sectors) : [];
  const topPerformers = market?.top_performers || [];

  const barData = {
    labels: catDist.map((c) => c.category),
    datasets: [
      {
        label: 'Saved Ideas',
        data: catDist.map((c) => c.count),
        backgroundColor: barColors.slice(0, catDist.length),
        borderRadius: 6,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: '#0f172a', borderColor: '#38bdf8', borderWidth: 1 },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', stepSize: 1 } },
    },
  };

  const kwBarData = {
    labels: topKw.map(([kw]) => kw),
    datasets: [
      {
        label: 'Frequency',
        data: topKw.map(([, c]) => c),
        backgroundColor: '#06b6d4',
        borderRadius: 6,
      },
    ],
  };

  const kwBarOptions = {
    indexAxis: 'y',
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', stepSize: 1 } },
      y: { grid: { display: false }, ticks: { color: '#f8fafc', font: { size: 12 } } },
    },
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="page-header">
        <h1>Industry Market Trends</h1>
        <p>Your idea portfolio overview paired with real performance from 14 public market leaders</p>
      </div>

      {/* KPI Strip */}
      <div className="stat-grid" style={{ marginBottom: '2rem' }}>
        <div className="workspace-surface">
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Overall Market Health</div>
          <div className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>{market?.overall_health ?? '—'}/100</div>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Across {market?.total_tickers ?? 14} tracked companies</div>
        </div>
        <div className="workspace-surface">
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Supported Industries</div>
          <div className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 800, color: '#38bdf8' }}>{market?.total_global_sectors ?? 26}</div>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Automatically matched to your ideas</div>
        </div>
        <div className="workspace-surface">
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Saved Ideas</div>
          <div className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 800, color: '#f8fafc' }}>{data?.total_ideas ?? 0}</div>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Average Score: {data?.average_score ?? 0}/10</div>
        </div>
      </div>

      {/* Tracked Sector Health Table */}
      {sectors.length > 0 && (
        <div className="workspace-surface" style={{ marginBottom: '2rem', overflowX: 'auto' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Industry Health Breakdown</h2>
          <table className="data-table">
            <caption className="visually-hidden">Market sector health and return metrics</caption>
            <thead>
              <tr>
                <th scope="col">Sector</th>
                <th scope="col">Tracked Companies</th>
                <th scope="col">Health Score</th>
                <th scope="col">Recent Growth</th>
                <th scope="col">Price Swings</th>
                <th scope="col">Stability Score</th>
              </tr>
            </thead>
            <tbody>
              {sectors
                .sort((a, b) => b[1].health_score - a[1].health_score)
                .map(([name, info]) => (
                  <tr key={name}>
                    <td style={{ fontWeight: 700, color: '#f8fafc' }}>{name}</td>
                    <td style={{ color: '#94a3b8' }}>{info.tickers?.join(', ')}</td>
                    <td>
                      <span className={`score-badge ${info.health_score >= 70 ? 'high' : info.health_score >= 50 ? 'medium' : 'low'}`}>
                        {info.health_score}/100
                      </span>
                    </td>
                    <td style={{ color: info.avg_recent_growth >= 0 ? '#10b981' : '#f43f5e', fontWeight: 700 }}>
                      {info.avg_recent_growth >= 0 ? '+' : ''}{info.avg_recent_growth}%
                    </td>
                    <td style={{ color: '#cbd5e1' }}>{info.avg_volatility}%</td>
                    <td style={{ color: '#38bdf8', fontWeight: 600 }}>{info.avg_sharpe}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Top Stock Performers */}
      {topPerformers.length > 0 && (
        <div className="workspace-surface" style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Top Industry Leaders</h2>
          <div className="workspace-grid-3">
            {topPerformers.map((t) => (
              <div key={t.ticker} style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <strong style={{ fontSize: '1.05rem', color: '#f8fafc' }}>{t.ticker}</strong>
                  <span style={{ fontSize: '0.76rem', color: '#38bdf8', fontWeight: 600 }}>{t.sector}</span>
                </div>
                <div style={{ fontSize: '0.86rem', color: t.recent_growth_pct >= 0 ? '#10b981' : '#f43f5e', fontWeight: 700 }}>
                  Recent Growth: {t.recent_growth_pct >= 0 ? '+' : ''}{t.recent_growth_pct}%
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Annualized Return: {t.annualized_return_pct}% · Trend: {t.trend}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Portfolio Charts */}
      <div className="chart-grid" style={{ marginBottom: '2rem' }}>
        <ChartBox title="Portfolio Ideas by Sector">
          <Bar data={barData} options={barOptions} />
        </ChartBox>
        <ChartBox title="Top Extracted Keywords">
          <Bar data={kwBarData} options={kwBarOptions} />
        </ChartBox>
      </div>
    </motion.div>
  );
}

export default Insights;