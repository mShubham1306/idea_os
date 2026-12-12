import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useActiveIdea } from '../context/IdeaContext';

const IDEA_GRAPH_NODES = [
  { path: '/analysis', label: 'Full Overview' },
  { path: '/powerbi', label: 'Charts' },
  { path: '/audit', label: 'AI Check' },
  { path: '/comparables', label: 'Similar Startups' },
  { path: '/copilot', label: 'AI Advisor' },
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
    <div className="relational-bar" role="region" aria-label="Active startup idea selector">
      <div className="relational-entity">
        <div className="relational-selector-wrap">
          <label htmlFor="active-idea-switcher" className="relational-label">
            Selected Idea
          </label>
          <select
            id="active-idea-switcher"
            className="relational-select"
            value={currentId}
            onChange={handleIdeaChange}
            disabled={loadingIdea}
          >
            <option value="demo">
              Sample: Automated Hygienic Street-Food Chain
            </option>
            {historyList.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {(item.title || item.idea || 'Untitled Idea').slice(0, 52)} ({item.score}/10)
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
              {ml.ml_success_probability}% Success Outlook
            </span>
          )}
          {activeIdea?.isDemo && (
            <span className="rel-pill rel-pill-demo">Sample Idea</span>
          )}
        </div>
      </div>

      <nav className="relational-nodes" aria-label="Views for selected idea">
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
      </nav>
    </div>
  );
}
