import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { getHistory } from '../services/api';
import { useActiveIdea } from '../context/IdeaContext';
import Loader from '../components/Loader';

function History() {
  const navigate = useNavigate();
  const { selectIdeaById, loadingIdea } = useActiveIdea();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('recent');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getHistory();
        setHistory(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const categories = useMemo(() => {
    const unique = new Set(history.map((h) => h.category || 'General'));
    return ['All', ...Array.from(unique).sort()];
  }, [history]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = history.filter((item) => {
      const catMatch = categoryFilter === 'All' || (item.category || 'General') === categoryFilter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        (item.title || '').toLowerCase().includes(q) ||
        (item.idea || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'score-desc') {
      return [...list].sort((a, b) => (b.score || 0) - (a.score || 0));
    }
    if (sortBy === 'score-asc') {
      return [...list].sort((a, b) => (a.score || 0) - (b.score || 0));
    }
    return list;
  }, [history, searchQuery, categoryFilter, sortBy]);

  const openRelationalRoute = async (reportId, targetPath) => {
    const loaded = await selectIdeaById(reportId);
    if (loaded) {
      navigate(targetPath);
    }
  };

  const getScoreClass = (score) => {
    if (score >= 8) return 'high';
    if (score >= 5) return 'medium';
    return 'low';
  };

  if (loading) return <Loader text="Loading Idea Registry..." />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>Idea Registry</h1>
          <p>Select any saved startup idea to hydrate its full relational analysis, audit, comparables, and copilot</p>
        </div>
        <Link to="/submit" className="btn btn-primary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.84rem' }}>
          + New Idea
        </Link>
      </div>

      {/* Filters */}
      {history.length > 0 && (
        <div className="workspace-surface" style={{ marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'end' }}>
          <div style={{ flex: '1 1 240px' }}>
            <label htmlFor="registry-search" className="form-label" style={{ fontSize: '0.76rem' }}>
              Search Ideas
            </label>
            <input
              id="registry-search"
              type="search"
              className="input"
              placeholder="Filter by title, description, or sector..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ padding: '0.6rem 0.85rem', fontSize: '0.86rem' }}
            />
          </div>

          <div style={{ flex: '0 1 180px' }}>
            <label htmlFor="registry-category" className="form-label" style={{ fontSize: '0.76rem' }}>
              Sector
            </label>
            <select
              id="registry-category"
              className="select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ padding: '0.6rem 2rem 0.6rem 0.85rem', fontSize: '0.86rem' }}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div style={{ flex: '0 1 180px' }}>
            <label htmlFor="registry-sort" className="form-label" style={{ fontSize: '0.76rem' }}>
              Sort Order
            </label>
            <select
              id="registry-sort"
              className="select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ padding: '0.6rem 2rem 0.6rem 0.85rem', fontSize: '0.86rem' }}
            >
              <option value="recent">Most Recent</option>
              <option value="score-desc">Highest Score</option>
              <option value="score-asc">Lowest Score</option>
            </select>
          </div>
        </div>
      )}

      {history.length === 0 ? (
        <div className="glass-card empty-state">
          <div className="empty-state-icon" aria-hidden="true">0</div>
          <h3>No Saved Ideas Yet</h3>
          <p>Submit your first startup idea to create an interactive record in the IdeaScope registry.</p>
          <Link to="/submit" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
            Submit an Idea
          </Link>
        </div>
      ) : (
        <div className="workspace-surface" style={{ padding: '0.75rem', overflowX: 'auto' }}>
          <table className="data-table">
            <caption className="visually-hidden">Saved startup ideas registry</caption>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Idea</th>
                <th scope="col">Sector</th>
                <th scope="col">Score</th>
                <th scope="col">Sentiment</th>
                <th scope="col">Date</th>
                <th scope="col">Relational Views</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item) => (
                <tr
                  key={item.id}
                  className="clickable-row"
                  onClick={() => openRelationalRoute(item.id, '/analysis')}
                >
                  <td style={{ color: 'var(--text-muted)', fontWeight: 700 }}>#{item.id}</td>
                  <td style={{ maxWidth: 340 }}>
                    <div style={{ fontWeight: 600, color: '#f8fafc', marginBottom: 2 }}>
                      {item.title || item.idea?.slice(0, 60)}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {item.idea?.slice(0, 85)}{(item.idea?.length || 0) > 85 ? '...' : ''}
                    </div>
                  </td>
                  <td>
                    <span className="keyword-pill">{item.category || 'General'}</span>
                  </td>
                  <td>
                    <span className={`score-badge ${getScoreClass(item.score)}`}>
                      {item.score}/10
                    </span>
                  </td>
                  <td>
                    <span className={`sentiment-badge ${item.sentiment || 'neutral'}`}>
                      {item.sentiment || 'neutral'}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.84rem', whiteSpace: 'nowrap' }}>{item.date}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '0.32rem 0.6rem', fontSize: '0.74rem' }}
                        disabled={loadingIdea}
                        onClick={(e) => {
                          e.stopPropagation();
                          openRelationalRoute(item.id, '/analysis');
                        }}
                      >
                        Overview
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '0.32rem 0.6rem', fontSize: '0.74rem' }}
                        disabled={loadingIdea}
                        onClick={(e) => {
                          e.stopPropagation();
                          openRelationalRoute(item.id, '/audit');
                        }}
                      >
                        Audit
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '0.32rem 0.6rem', fontSize: '0.74rem' }}
                        disabled={loadingIdea}
                        onClick={(e) => {
                          e.stopPropagation();
                          openRelationalRoute(item.id, '/copilot');
                        }}
                      >
                        Copilot
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
}

export default History;