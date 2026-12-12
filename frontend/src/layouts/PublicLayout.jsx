import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

function PublicLayout() {
  return (
    <div className="landing-container">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default PublicLayout;