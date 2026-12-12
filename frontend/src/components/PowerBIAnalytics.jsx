import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut, Radar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend
);

export default function PowerBIAnalytics({ mlPrediction, geminiAudit, detailed, sector }) {
  const [activeTab, setActiveTab] = useState('overview');

  const ml = mlPrediction || {};
  const audit = geminiAudit || {};
  const det = detailed || {};
  const quartiles = ml.sector_quartiles || { p25: 60000, median: 350000, p75: 2000000, p90: 9000000 };
  const histBins = ml.histogram_distribution || [
    { label: '< $50K', count: 420 },
    { label: '$50K - $250K', count: 360 },
    { label: '$250K - $1M', count: 300 },
    { label: '$1M - $5M', count: 240 },
    { label: '$5M - $20M', count: 120 },
    { label: '> $20M', count: 60 },
  ];

  const histData = {
    labels: histBins.map((b) => b.label),
    datasets: [
      {
        label: `Startups in ${ml.matched_sector || sector || 'Sector'}`,
        data: histBins.map((b) => b.count),
        backgroundColor: histBins.map((_, i) =>
          i === 2 ? 'rgba(6, 182, 212, 0.85)' : 'rgba(59, 130, 246, 0.45)'
        ),
        borderColor: histBins.map((_, i) => (i === 2 ? '#06b6d4' : 'rgba(59, 130, 246, 0.8)')),
        borderWidth: 1.5,
        borderRadius: 4,
      },
    ],
  };

  const histOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: '#3b82f6',
        borderWidth: 1,
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
      },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#94a3b8' } },
      y: { grid: { color: 'rgba(255,255,255,0.06)' }, ticks: { color: '#94a3b8' } },
    },
  };

  const benchmarkData = {
    labels: ['Innovation', 'Market Demand', 'Scalability', 'Viability Index', 'Defensibility'],
    datasets: [
      {
        label: 'Active Idea',
        data: [
          det.innovation || 70,
          det.market_demand || 65,
          det.scalability || 60,
          Math.min(100, Math.round((ml.ml_success_probability || 55) * 1.1)),
          det.innovation ? Math.round(det.innovation * 0.85) : 60,
        ],
        backgroundColor: 'rgba(6, 182, 212, 0.75)',
        borderColor: '#06b6d4',
        borderWidth: 1.5,
        borderRadius: 4,
      },
      {
        label: 'Industry Average',
        data: [52, 58, 50, Math.round(ml.sector_success_rate || 50), 48],
        backgroundColor: 'rgba(148, 163, 184, 0.25)',
        borderColor: '#94a3b8',
        borderWidth: 1.5,
        borderRadius: 4,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1', font: { size: 12 } } },
      tooltip: { backgroundColor: '#0f172a', borderColor: '#06b6d4', borderWidth: 1 },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#94a3b8' } },
      y: { max: 100, grid: { color: 'rgba(255,255,255,0.06)' }, ticks: { color: '#94a3b8' } },
    },
  };

  const pieData = {
    labels: ['Product & Engineering', 'Customer Acquisition (GTM)', 'Compliance & Legal', 'Operational Reserve'],
    datasets: [
      {
        data: [42, 33, 10, 15],
        backgroundColor: [
          'rgba(59, 130, 246, 0.85)',
          'rgba(16, 185, 129, 0.85)',
          'rgba(245, 158, 11, 0.85)',
          'rgba(139, 92, 246, 0.85)',
        ],
        borderColor: '#0f172a',
        borderWidth: 2,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: '#cbd5e1', boxWidth: 12, padding: 12 } },
    },
  };

  const radarData = {
    labels: ['Innovation', 'Market Demand', 'Execution Feasibility', 'Scalability', 'Sector Momentum'],
    datasets: [
      {
        label: 'Current Profile',
        data: [
          det.innovation || 70,
          det.market_demand || 65,
          80,
          det.scalability || 60,
          Math.min(100, Math.round((ml.sector_success_rate || 52) * 1.4)),
        ],
        backgroundColor: 'rgba(6, 182, 212, 0.25)',
        borderColor: '#06b6d4',
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#fff',
        borderWidth: 2,
      },
    ],
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      r: {
        angleLines: { color: 'rgba(255,255,255,0.08)' },
        grid: { color: 'rgba(255,255,255,0.08)' },
        pointLabels: { color: '#cbd5e1', font: { size: 11 } },
        ticks: { backdropColor: 'transparent', color: '#64748b', stepSize: 20 },
        suggestedMin: 20,
        suggestedMax: 100,
      },
    },
  };

  const formatCurrency = (val) => {
    if (!val) return '$0';
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
    return `$${val}`;
  };

  return (
    <div className="powerbi-container">
      {/* Header & Tabs */}
      <div
        className="workspace-surface"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          borderColor: 'rgba(59, 130, 246, 0.25)',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc', margin: '0 0 0.2rem 0' }}>
            IdeaScope Visual Analytics
          </h2>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            Benchmarked against 66,368 real startup records &amp; AI verification
          </span>
        </div>

        <div role="tablist" aria-label="Analytics chart views" style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', background: 'rgba(2, 6, 23, 0.5)', padding: '0.35rem', borderRadius: '10px' }}>
          {[
            { id: 'overview', label: 'All 4 Charts' },
            { id: 'distributions', label: 'Funding Brackets' },
            { id: 'benchmarks', label: 'Funding & Peers' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 600,
                background: activeTab === tab.id ? 'linear-gradient(135deg, #3b82f6, #06b6d4)' : 'transparent',
                color: activeTab === tab.id ? '#fff' : '#94a3b8',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="workspace-surface" style={{ borderLeft: '4px solid #06b6d4' }}>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase' }}>Success Outlook</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#06b6d4', margin: '0.25rem 0' }}>
            {ml.ml_success_probability ?? 58.5}%
          </div>
          <div style={{ fontSize: '0.75rem', color: '#10b981' }}>{ml.risk_index || 'Moderate Risk'}</div>
        </div>

        <div className="workspace-surface" style={{ borderLeft: '4px solid #3b82f6' }}>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase' }}>AI Verification Confidence</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#3b82f6', margin: '0.25rem 0' }}>
            {audit.accuracy_confidence ?? 82}%
          </div>
          <Link to="/audit" style={{ fontSize: '0.75rem', color: '#38bdf8' }}>
            {audit.audit_verdict || 'View AI Verification'} →
          </Link>
        </div>

        <div className="workspace-surface" style={{ borderLeft: '4px solid #10b981' }}>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase' }}>Estimated Sector Funding</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#10b981', margin: '0.25rem 0' }}>
            {formatCurrency(ml.estimated_funding_usd || quartiles.median)}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Typical Median: {formatCurrency(quartiles.median)}</div>
        </div>

        <div className="workspace-surface" style={{ borderLeft: '4px solid #8b5cf6' }}>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', textTransform: 'uppercase' }}>Startups Compared</div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#a78bfa', margin: '0.25rem 0' }}>
            {(ml.model_info?.dataset_records ?? 66368).toLocaleString()}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
            Historical Outcome Accuracy: {ml.model_info?.validation_accuracy ?? '68.9'}%
          </div>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="workspace-grid-2">
          <div className="workspace-surface" style={{ height: '340px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f8fafc', marginBottom: '1rem' }}>
              Multi-Dimension Benchmark (Idea vs. Sector Cohort)
            </h3>
            <div style={{ height: '255px' }}>
              <Bar data={benchmarkData} options={barOptions} />
            </div>
          </div>

          <div className="workspace-surface" style={{ height: '340px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f8fafc', marginBottom: '1rem' }}>
              5-Axis Moat &amp; Competitiveness Radar
            </h3>
            <div style={{ height: '255px' }}>
              <Radar data={radarData} options={radarOptions} />
            </div>
          </div>

          <div className="workspace-surface" style={{ height: '340px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f8fafc', marginBottom: '1rem' }}>
              Sector Funding Histogram
            </h3>
            <div style={{ height: '255px' }}>
              <Bar data={histData} options={histOptions} />
            </div>
          </div>

          <div className="workspace-surface" style={{ height: '340px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f8fafc', marginBottom: '1rem' }}>
              Suggested Early Capital Allocation
            </h3>
            <div style={{ height: '255px' }}>
              <Doughnut data={pieData} options={pieOptions} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'distributions' && (
        <div className="workspace-surface">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.4rem' }}>
            Typical Startup Funding Ranges ({ml.matched_sector || sector})
          </h3>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1.25rem' }}>
            Funding distribution across {ml.sector_sample_size || 1500} similar companies. Cyan highlights the typical mid-point range.
          </p>
          <div style={{ height: '380px' }}>
            <Bar data={histData} options={histOptions} />
          </div>
        </div>
      )}

      {activeTab === 'benchmarks' && (
        <div className="workspace-grid-2">
          <div className="workspace-surface">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '1rem' }}>
              Industry Funding Stages
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { label: 'Early Seed Stage (Lower 25%)', val: quartiles.p25, color: '#94a3b8' },
                { label: 'Typical Mid-Point (Median)', val: quartiles.median, color: '#06b6d4' },
                { label: '75th Percentile (Growth)', val: quartiles.p75, color: '#3b82f6' },
                { label: '90th Percentile (Leaders)', val: quartiles.p90, color: '#10b981' },
              ].map((q, idx) => (
                <div key={q.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.25rem' }}>
                    <span style={{ color: '#cbd5e1' }}>{q.label}</span>
                    <span style={{ color: q.color, fontWeight: 700 }}>{formatCurrency(q.val)}</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${(idx + 1) * 24}%`, height: '100%', background: q.color, borderRadius: '3px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="workspace-surface">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                Cohort Precedents
              </h3>
              <Link to="/comparables" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 600 }}>
                Full Comps →
              </Link>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.74rem', color: '#10b981', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.4rem' }}>
                Funded Precedents
              </div>
              {ml.historical_comparables?.success?.length ? (
                ml.historical_comparables.success.map((c, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'rgba(16, 185, 129, 0.08)', borderRadius: '6px', marginBottom: '0.35rem', fontSize: '0.82rem' }}>
                    <span style={{ color: '#f8fafc', fontWeight: 500 }}>{c.name}</span>
                    <span style={{ color: '#10b981' }}>{formatCurrency(c.funding_numeric)}</span>
                  </div>
                ))
              ) : (
                <div style={{ color: '#94a3b8', fontSize: '0.82rem' }}>No funded precedents available</div>
              )}
            </div>

            <div>
              <div style={{ fontSize: '0.74rem', color: '#f43f5e', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.4rem' }}>
                Closed Precedents
              </div>
              {ml.historical_comparables?.cautionary?.length ? (
                ml.historical_comparables.cautionary.map((c, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'rgba(244, 63, 94, 0.08)', borderRadius: '6px', marginBottom: '0.35rem', fontSize: '0.82rem' }}>
                    <span style={{ color: '#f8fafc', fontWeight: 500 }}>{c.name}</span>
                    <span style={{ color: '#f43f5e' }}>Closed</span>
                  </div>
                ))
              ) : (
                <div style={{ color: '#94a3b8', fontSize: '0.82rem' }}>None flagged</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}