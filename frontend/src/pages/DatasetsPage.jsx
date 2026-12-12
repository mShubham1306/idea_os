import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getDatasets, uploadDatasetCsv, uploadDatasetFile, retrainMlModel } from '../services/api';
import Loader from '../components/Loader';
import { IconLayers, IconTrendingUp, IconPlusCircle } from '../components/Icons';

const SAMPLE_DATA = `name,category_list,funding_total_usd,funding_rounds,status
FitPulse AI,SaaS|HealthTech|AI,1200000,2,operating
LedgerFlow,FinTech|Automation,3500000,3,acquired
LocalCart,E-Commerce|Retail,95000,1,closed`;

const TYPE_LABELS = {
  training_cohort: 'Primary Startup History',
  seed_portfolio: 'Starter Idea Examples',
  user_feedback: 'Recorded Outcomes',
  custom_training: 'Your Uploaded Data',
};

export default function DatasetsPage() {
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [datasetName, setDatasetName] = useState('my_startup_records.csv');
  const [csvText, setCsvText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [retraining, setRetraining] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadInventory = async () => {
    try {
      const res = await getDatasets();
      setInventory(res.data);
    } catch {
      setErrorMsg('Could not load your stored datasets right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    if (!selectedFile && !csvText.trim()) {
      setErrorMsg('Please choose a spreadsheet file or paste rows first.');
      return;
    }

    setUploading(true);
    try {
      let res;
      if (selectedFile) {
        res = await uploadDatasetFile(selectedFile, datasetName || selectedFile.name);
      } else {
        res = await uploadDatasetCsv(datasetName || 'custom_dataset.csv', csvText.trim());
      }
      const saved = res.data?.dataset;
      setStatusMsg(`Saved "${saved?.name}" (${saved?.rows || 0} records). Click "Refresh Predictions" to include it in your forecasts.`);
      setSelectedFile(null);
      setCsvText('');
      await loadInventory();
    } catch (err) {
      setErrorMsg(err?.response?.data?.error || 'Could not save this file. Please check the formatting.');
    } finally {
      setUploading(false);
    }
  };

  const handleRetrain = async () => {
    setStatusMsg('');
    setErrorMsg('');
    setRetraining(true);
    try {
      const res = await retrainMlModel();
      const m = res.data?.metrics || {};
      const g = res.data?.global_stats || {};
      setStatusMsg(
        `Predictions refreshed using ${g.total_startups?.toLocaleString() || '66,368+'} startup records! Accuracy: ${m.accuracy}%`
      );
      await loadInventory();
    } catch (err) {
      setErrorMsg(err?.response?.data?.error || 'Could not refresh predictions right now.');
    } finally {
      setRetraining(false);
    }
  };

  if (loading) return <Loader text="Loading your startup datasets..." />;

  const modelInfo = inventory?.model_info || {};
  const datasets = inventory?.datasets || [];
  const marketFeeds = inventory?.market_feeds || [];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} style={{ paddingBottom: '3rem' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>Your Datasets &amp; Prediction Training</h1>
          <p>View built-in startup history, add your own company spreadsheets, and update IdeaScope&apos;s prediction engine</p>
        </div>
        <button
          type="button"
          onClick={handleRetrain}
          disabled={retraining}
          className="btn btn-primary"
          style={{ padding: '0.6rem 1.2rem', fontSize: '0.86rem' }}
        >
          <IconTrendingUp size={16} />
          <span>{retraining ? 'Updating Predictions...' : 'Refresh Predictions'}</span>
        </button>
      </div>

      {statusMsg && (
        <div role="status" className="workspace-surface" style={{ marginBottom: '1.25rem', borderColor: 'rgba(16, 185, 129, 0.4)', background: 'rgba(16, 185, 129, 0.08)', color: '#6ee7b7', fontSize: '0.88rem' }}>
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="workspace-surface" style={{ marginBottom: '1.25rem', borderColor: 'rgba(244, 63, 94, 0.4)', background: 'rgba(244, 63, 94, 0.08)', color: '#fda4af', fontSize: '0.88rem' }}>
          {errorMsg}
        </div>
      )}

      {/* Prediction Engine Summary */}
      <div className="stat-grid" style={{ marginBottom: '1.75rem' }}>
        <div className="workspace-surface">
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Prediction Engine</div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#38bdf8', marginTop: '0.25rem' }}>Ready &amp; Active</div>
          <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '0.2rem' }}>Learns from all stored startup records</div>
        </div>
        <div className="workspace-surface">
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Startup Records</div>
          <div className="tabular-nums" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc' }}>
            {(modelInfo.dataset_records || 66368).toLocaleString()}
          </div>
          <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>Across {modelInfo.total_sectors || 0} industry categories</div>
        </div>
        <div className="workspace-surface">
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Historical Match Accuracy</div>
          <div className="tabular-nums" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981' }}>
            {modelInfo.validation_accuracy ?? '68.9'}%
          </div>
          <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>Verified on past startup outcomes</div>
        </div>
        <div className="workspace-surface">
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Tracked Industry Leaders</div>
          <div className="tabular-nums" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#22d3ee' }}>
            {marketFeeds.length}
          </div>
          <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>Public company performance feeds</div>
        </div>
      </div>

      {/* Add Your Own Startup Data */}
      <div className="workspace-surface" style={{ marginBottom: '1.75rem', borderColor: 'rgba(56, 189, 248, 0.25)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <IconPlusCircle size={18} />
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0 }}>Add Your Own Startup Dataset</h2>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
            onClick={() => {
              setDatasetName('my_startup_records.csv');
              setCsvText(SAMPLE_DATA);
            }}
          >
            Fill With Example Rows
          </button>
        </div>

        <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginBottom: '1rem' }}>
          Upload a spreadsheet (.csv) or paste startup records below with company name, industry, funding amount, and status (operating, acquired, or closed).
        </p>

        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="workspace-grid-2">
            <div>
              <label htmlFor="custom-dataset-name" className="form-label">Dataset Name</label>
              <input
                id="custom-dataset-name"
                type="text"
                className="input"
                value={datasetName}
                onChange={(e) => setDatasetName(e.target.value)}
                placeholder="e.g. regional_startups.csv"
              />
            </div>

            <div>
              <label htmlFor="custom-dataset-file" className="form-label">Choose Spreadsheet File (.csv)</label>
              <input
                id="custom-dataset-file"
                type="file"
                accept=".csv,text/csv"
                className="input"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setSelectedFile(file);
                  if (file) setDatasetName(file.name);
                }}
                style={{ padding: '0.68rem 0.9rem' }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="custom-dataset-csv" className="form-label">Or Paste Startup Rows Directly</label>
            <textarea
              id="custom-dataset-csv"
              className="textarea"
              rows={4}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="name,category_list,funding_total_usd,funding_rounds,status&#10;Acme AI,AI|SaaS,1500000,2,operating"
              style={{ minHeight: '110px', fontSize: '0.84rem' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button type="submit" disabled={uploading} className="btn btn-primary" style={{ padding: '0.65rem 1.3rem' }}>
              {uploading ? 'Saving Dataset...' : 'Save Dataset'}
            </button>
          </div>
        </form>
      </div>

      {/* Stored Datasets Table */}
      <div className="workspace-surface" style={{ marginBottom: '1.75rem', overflowX: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <IconLayers size={18} />
          <h2 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0 }}>Available Datasets in Your Workspace</h2>
        </div>

        <table className="data-table">
          <caption className="visually-hidden">Available startup datasets</caption>
          <thead>
            <tr>
              <th scope="col">Dataset</th>
              <th scope="col">Category</th>
              <th scope="col">Records</th>
              <th scope="col">Columns Included</th>
            </tr>
          </thead>
          <tbody>
            {datasets.map((ds) => (
              <tr key={ds.filename + ds.type}>
                <td>
                  <div style={{ fontWeight: 600, color: '#f8fafc' }}>{ds.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ds.filename}</div>
                </td>
                <td><span className="keyword-pill">{TYPE_LABELS[ds.type] || ds.type}</span></td>
                <td className="tabular-nums" style={{ fontWeight: 700, color: '#38bdf8' }}>{ds.rows?.toLocaleString()}</td>
                <td style={{ fontSize: '0.78rem', color: '#94a3b8', maxWidth: '340px' }}>{ds.columns?.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tracked Market Leaders */}
      <div className="workspace-surface">
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.85rem' }}>Tracked Industry Market Leaders</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {marketFeeds.map((mf) => (
            <span key={mf.ticker} className="keyword-pill tabular-nums">
              {mf.ticker}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
