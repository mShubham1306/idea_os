import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useActiveIdea } from '../context/IdeaContext';

const IDEA_GRAPH_NODES = [
  { path: '/analysis', label: 'Overview & 7D' },
  { path: '/powerbi', label: 'ML & Visuals' },
  { path: '/audit', label: 'Gemini Audit' },
  { path: '/comparables', label: '66k Comps' },
  { path: '/copilot', label: 'Copilot' },
];

export default function RelationalIdeaBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeIdea, historyList, selectIdeaById, resetToDemo, loadingIdea } = useActiveIdea();

  const idea = activeIdea?.idea || {};
  const report = activeIdea?.report || {};
  const ml = activeIdea?.ml_prediction || {};
  const score = activeIdea?.score ?? report?.score ?? 0;
  const sector = activeIdea?.detected_sector || idea?.category || 'General';
  const currentId = report?.id ? String(report.id) : 'demo';

  const handleIdeaChange = async (e) => {
    const val = e.target.value;
    if (val === 'demo') {
      resetToDemo();
      return;
    }
    const loaded = await selectIdeaById(Number(val));
    if (loaded && !IDEA_GRAPH_NODES.some((n) => n.path === location.pathname)) {
      navigate('/analysis');
    }
  };

  return (
    <div className="relational-bar" role="region" aria-label="Active idea relational context">
      <div className="relational-entity">
        <div className="relational-selector-wrap">
          <label htmlFor="active-idea-switcher" className="relational-label">
            Active Idea
          </label>
          <select
            id="active-idea-switcher"
            className="relational-select"
            value={currentId}
            onChange={handleIdeaChange}
            disabled={loadingIdea}
          >
            <option value="demo">
              Sample: Automated Hygienic QSR Street-Food Chain
            </option>
            {historyList.map((item) => (
              <option key={item.id} value={String(item.id)}>
                #{item.id} · {(item.title || item.idea || 'Untitled').slice(0, 48)} ({item.score}/10)
              </option>
            ))}
          </select>
        </div>

        <div className="relational-badges">
          <span className="rel-pill rel-pill-sector">{sector}</span>
          <span className="rel-pill rel-pill-score">
            Score {typeof score === 'number' ? score.toFixed(1) : score}/10
          </span>
          {ml.ml_success_probability != null && (
            <span className="rel-pill rel-pill-ml">
              ML {ml.ml_success_probability}%
            </span>
          )}
          {activeIdea?.isDemo && (
            <span className="rel-pill rel-pill-demo">Sample Mode</span>
          )}
        </div>
      </div>

      <nav className="relational-nodes" aria-label="Related views for active idea">
        {IDEA_GRAPH_NODES.map((node) => {
          const active = location.pathname === node.path;
          return (
            <Link
              key={node.path}
              to={node.path}
              className={`rel-node-link ${active ? 'active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              {node.label}
            </Link>
          );
        })}
        <Link to="/submit" className="rel-new-btn">
          + New Idea
        </Link>
      </nav>
    </div>
  );
}
