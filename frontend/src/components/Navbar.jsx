import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/navbar.css';

function Navbar() {
  const location = useLocation();
  const isActive = (path) => (location.pathname === path ? 'active' : '');

  return (
    <header>
      <nav className="navbar" aria-label="Primary">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon" aria-hidden="true">IO</span>
          <span className="brand-name">Idea_OS</span>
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
            Validate Idea
          </Link>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;