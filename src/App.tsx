import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/AppShell';
import { DashboardPage, CoinDetailPage, AnalyticsPage, SettingsPage } from './pages/Pages';
import { BlockchainPage } from './pages/BlockchainPage';
import { MlLabPage } from './pages/MlLabPage';
import { AiAnalystPage } from './pages/AiAnalystPage';
import { ReportsPage } from './pages/ReportsPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { ContentStudioPage } from './pages/ContentStudioPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="coin/:coinId" element={<CoinDetailPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="blockchain" element={<BlockchainPage />} />
          <Route path="ml-lab" element={<MlLabPage />} />
          <Route path="analyst" element={<AiAnalystPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="glossary" element={<GlossaryPage />} />
          <Route path="content-studio" element={<ContentStudioPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}