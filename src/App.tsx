/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Navbar, SitePageTab } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutAndWorkflowSection } from './components/AboutAndWorkflowSection';
import {
  OperationalDashboard,
  PortalTabId,
} from './components/OperationalDashboard';
import { SiteFooter } from './components/SiteFooter';

export default function App() {
  const [activePage, setActivePage] = useState<SitePageTab>('home');
  const [dashboardTab, setDashboardTab] = useState<PortalTabId>('overview');

  const handleSelectPage = (page: SitePageTab) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDashboard = (tab: PortalTabId = 'overview') => {
    setDashboardTab(tab);
    setActivePage('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen frost-snowflake-canvas text-[#16263D] flex flex-col">
      <Navbar activePage={activePage} onSelectPage={handleSelectPage} />

      <main className="flex-1 flex flex-col">
        {activePage === 'home' && (
          <HeroSection
            onExplore={() => handleSelectPage('about-workflow')}
            onViewDashboard={handleOpenDashboard}
          />
        )}

        {activePage === 'about-workflow' && (
          <AboutAndWorkflowSection onOpenDashboard={handleOpenDashboard} />
        )}

        {activePage === 'dashboard' && (
          <OperationalDashboard initialTab={dashboardTab} />
        )}
      </main>

      <SiteFooter onSelectPage={handleSelectPage} />
    </div>
  );
}
