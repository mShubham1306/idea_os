import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrandLogo, IconArrowRight } from './Icons';
import '../styles/navbar.css';

function Navbar() {
  const location = useLocation();
  const isActive = (path) => (location.pathname === path ? 'active' : '');

  return (
    <header>
      <nav className="navbar" aria-label="Primary">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">
            <BrandLogo size={18} />
          </span>
          <span className="brand-name">IdeaScope</span>
        </Link>

        <div className="nav-links">
          <a href="/#architecture">Architecture</a>
          <a href="/#market">Market Pulse</a>
          <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
          <Link to="/analysis" className={isActive('/analysis')}>Workspace</Link>
          <Link to="/history" className={isActive('/history')}>Registry</Link>
        </div>

        <div className="nav-actions">
          <a
            href="https://github.com/mShubham1306/idea_os"
            target="_blank"
            rel="noreferrer"
            className="nav-btn nav-btn-ghost"
          >
            GitHub
          </a>
          <Link to="/submit" className="nav-btn nav-btn-primary">
            <span>Validate Idea</span>
            <IconArrowRight size={14} />
          </Link>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;