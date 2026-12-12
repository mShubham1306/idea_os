import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import RelationalIdeaBar from '../components/RelationalIdeaBar';
import { getLlmConfig, getStoredLlmConfig } from '../services/api';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/submit': 'Validate New Idea',
  '/history': 'Saved Ideas',
  '/analysis': 'Full Idea Overview',
  '/powerbi': 'Charts & Forecasts',
  '/audit': 'AI Verification Check',
  '/comparables': 'Similar Startups',
  '/copilot': 'AI Startup Advisor',
  '/insights': 'Market Trends',
  '/datasets': 'Your Datasets',
  '/settings': 'AI Key Setup',
};

function DashboardLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [llmInfo, setLlmInfo] = useState(null);

  useEffect(() => {
    const local = getStoredLlmConfig();
    if (local?.api_key) {
      setLlmInfo({ configured: true, model: local.model || 'Connected', source: 'browser' });
    }
    getLlmConfig()
      .then((res) => {
        if (res.data) setLlmInfo(res.data);
      })
      .catch(() => {});
  }, [location.pathname]);

  const pageTitle = PAGE_TITLES[location.pathname] || 'Workspace';

  return (
    <div className="dashboard-layout">
      <a href="#workspace-main" className="skip-link visually-hidden">
        Skip to workspace content
      </a>
      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="dashboard-main">
        {/* Top Workspace Navbar */}
        <header className="workspace-topbar">
          <div className="workspace-topbar-left">
            <button
              type="button"
              className="workspace-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <nav aria-label="Breadcrumb" className="workspace-breadcrumb">
              <Link to="/" className="breadcrumb-root">IdeaScope</Link>
              <span aria-hidden="true" className="breadcrumb-sep">/</span>
              <span className="breadcrumb-current">{pageTitle}</span>
            </nav>
          </div>

          <div className="workspace-topbar-right">
            <Link to="/datasets" className="topbar-status-pill" title="View or add your startup datasets">
              <span className="status-dot status-dot-blue" aria-hidden="true" />
              <span>66,000+ Startup Records</span>
            </Link>
            <Link to="/settings" className="topbar-status-pill" title="Connect or change your AI key">
              <span className={`status-dot ${llmInfo?.configured ? 'status-dot-green' : 'status-dot-amber'}`} aria-hidden="true" />
              <span>{llmInfo?.configured ? 'AI Advisor Connected' : 'Connect AI Key'}</span>
            </Link>
            <Link to="/submit" className="rel-new-btn">
              + Validate Idea
            </Link>
          </div>
        </header>

        <RelationalIdeaBar />
        <main id="workspace-main" className="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;