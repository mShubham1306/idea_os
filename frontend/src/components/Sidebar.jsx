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

function Sidebar({ mobileOpen = false, onClose = () => {} }) {
  const location = useLocation();
  const isActive = (path) => (location.pathname === path ? 'active' : '');

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Workspace Sidebar">
        {/* Brand Header */}
        <Link to="/" className="sidebar-brand" onClick={onClose}>
          <span className="sidebar-brand-icon">
            <BrandLogo size={19} />
          </span>
          <span className="sidebar-brand-text">
            <span className="sidebar-brand-name">IdeaScope</span>
            <span className="sidebar-brand-sub">Startup Intelligence</span>
          </span>
        </Link>

        {/* Folder 1: Workspace */}
        <span className="sidebar-section-label">Workspace</span>
        <nav className="sidebar-nav" aria-label="Workspace navigation">
          <Link to="/dashboard" className={isActive('/dashboard')} onClick={onClose}>
            <IconDashboard size={18} />
            <span>Dashboard</span>
          </Link>
          <Link to="/submit" className={isActive('/submit')} onClick={onClose}>
            <IconPlusCircle size={18} />
            <span>Validate New Idea</span>
          </Link>
          <Link to="/history" className={isActive('/history')} onClick={onClose}>
            <IconClock size={18} />
            <span>Saved Ideas</span>
          </Link>
        </nav>

        {/* Folder 2: Idea Report */}
        <span className="sidebar-section-label">Idea Report</span>
        <nav className="sidebar-nav" aria-label="Active idea report views">
          <Link to="/analysis" className={isActive('/analysis')} onClick={onClose}>
            <IconFileAnalytics size={18} />
            <span>Full Overview</span>
          </Link>
          <Link to="/powerbi" className={isActive('/powerbi')} onClick={onClose}>
            <IconBarChart size={18} />
            <span>Charts &amp; Forecasts</span>
          </Link>
          <Link to="/audit" className={isActive('/audit')} onClick={onClose}>
            <IconShieldCheck size={18} />
            <span>AI Verification</span>
          </Link>
          <Link to="/comparables" className={isActive('/comparables')} onClick={onClose}>
            <IconLayers size={18} />
            <span>Similar Startups</span>
          </Link>
          <Link to="/copilot" className={isActive('/copilot')} onClick={onClose}>
            <IconMessage size={18} />
            <span>AI Advisor</span>
          </Link>
        </nav>

        {/* Folder 3: Market & Setup */}
        <span className="sidebar-section-label">Market &amp; Setup</span>
        <nav className="sidebar-nav" aria-label="Market trends and data setup">
          <Link to="/insights" className={isActive('/insights')} onClick={onClose}>
            <IconActivity size={18} />
            <span>Market Trends</span>
          </Link>
          <Link to="/datasets" className={isActive('/datasets')} onClick={onClose}>
            <IconLayers size={18} />
            <span>Your Datasets</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <nav className="sidebar-nav" aria-label="AI key setup">
            <Link to="/settings" className={isActive('/settings')} onClick={onClose}>
              <IconSettings size={18} />
              <span>AI Key Setup</span>
            </Link>
          </nav>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;