import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import RelationalIdeaBar from '../components/RelationalIdeaBar';

function DashboardLayout() {
  return (
    <div className="dashboard-layout">
      <a href="#workspace-main" className="skip-link visually-hidden">
        Skip to workspace content
      </a>
      <Sidebar />
      <div className="dashboard-main">
        <RelationalIdeaBar />
        <main id="workspace-main" className="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;