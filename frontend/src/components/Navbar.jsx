import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrandLogo, IconArrowRight } from './Icons';
import '../styles/navbar.css';

function Navbar() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = (path) => (location.pathname === path ? 'active' : '');

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Primary">
        <div className="navbar-inner">
          <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
            <span className="brand-icon">
              <BrandLogo size={18} />
            </span>
            <span className="brand-name">IdeaScope</span>
          </Link>

          <div className="nav-links">
            <a href="/#how-it-works">How It Works</a>
            <a href="/#datasets">Your Data &amp; AI</a>
            <a href="/#market">Market Trends</a>
            <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
            <Link to="/datasets" className={isActive('/datasets')}>My Data</Link>
            <Link to="/history" className={isActive('/history')}>Saved Ideas</Link>
          </div>

          <div className="nav-actions">
            <Link to="/settings" className="nav-btn nav-btn-ghost">
              AI Setup
            </Link>
            <Link to="/submit" className="nav-btn nav-btn-primary">
              <span>Validate Idea</span>
              <IconArrowRight size={14} />
            </Link>
            <button
              type="button"
              className="nav-menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="mobile-primary-nav"
              aria-label="Toggle navigation menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                {menuOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="mobile-primary-nav" className="mobile-nav-drawer">
            <a href="/#how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
            <a href="/#datasets" onClick={() => setMenuOpen(false)}>Your Data &amp; AI</a>
            <a href="/#market" onClick={() => setMenuOpen(false)}>Market Trends</a>
            <Link to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
            <Link to="/datasets" onClick={() => setMenuOpen(false)}>My Data</Link>
            <Link to="/settings" onClick={() => setMenuOpen(false)}>AI Setup</Link>
            <Link to="/submit" className="nav-btn nav-btn-primary" onClick={() => setMenuOpen(false)}>
              Validate Idea
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;