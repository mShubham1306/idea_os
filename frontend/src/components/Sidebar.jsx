import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BrandLogo,
  IconDashboard,
  IconPlusCircle,
  IconClock,
  IconFileAnalytics,
  IconBarChart,
  IconShieldCheck,
  IconLayers,
  IconMessage,
  IconActivity,
  IconSettings,
} from './Icons';
import '../styles/sidebar.css';

function Sidebar() {
  const location = useLocation();
  const isActive = (path) => (location.pathname === path ? 'active' : '');

  return (
    <aside className="sidebar" aria-label="Workspace Sidebar">
      {/* Brand Header */}
      <Link to="/" className="sidebar-brand">
        <span className="sidebar-brand-icon">
          <BrandLogo size={19} />
        </span>
        <span className="sidebar-brand-text">
          <span className="sidebar-brand-name">IdeaScope</span>
          <span className="sidebar-brand-sub">Startup Intelligence</span>
        </span>
      </Link>

      {/* Section 1: Portfolio & Input */}
      <span className="sidebar-section-label">Portfolio</span>
      <nav className="sidebar-nav" aria-label="Portfolio navigation">
        <Link to="/dashboard" className={isActive('/dashboard')}>
          <IconDashboard size={18} />
          <span>Dashboard</span>
        </Link>
        <Link to="/submit" className={isActive('/submit')}>
          <IconPlusCircle size={18} />
          <span>Validate New Idea</span>
        </Link>
        <Link to="/history" className={isActive('/history')}>
          <IconClock size={18} />
          <span>Idea Registry</span>
        </Link>
      </nav>

      {/* Section 2: Active Idea Relational Views */}
      <span className="sidebar-section-label">Active Idea Graph</span>
      <nav className="sidebar-nav" aria-label="Active idea views">
        <Link to="/analysis" className={isActive('/analysis')}>
          <IconFileAnalytics size={18} />
          <span>Idea Overview &amp; 7D</span>
        </Link>
        <Link to="/powerbi" className={isActive('/powerbi')}>
          <IconBarChart size={18} />
          <span>ML &amp; Market Visuals</span>
        </Link>
        <Link to="/audit" className={isActive('/audit')}>
          <IconShieldCheck size={18} />
          <span>Gemini 3.6 Audit</span>
        </Link>
        <Link to="/comparables" className={isActive('/comparables')}>
          <IconLayers size={18} />
          <span>66k Startup Comps</span>
        </Link>
        <Link to="/copilot" className={isActive('/copilot')}>
          <IconMessage size={18} />
          <span>AI Copilot Studio</span>
        </Link>
      </nav>

      {/* Section 3: Market & System */}
      <span className="sidebar-section-label">Intelligence</span>
      <nav className="sidebar-nav" aria-label="Market and system navigation">
        <Link to="/insights" className={isActive('/insights')}>
          <IconActivity size={18} />
          <span>Sector &amp; Stock Intel</span>
        </Link>
      </nav>

      <div className="sidebar-footer">
        <nav className="sidebar-nav" aria-label="System settings">
          <Link to="/settings" className={isActive('/settings')}>
            <IconSettings size={18} />
            <span>Engine &amp; Settings</span>
          </Link>
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;