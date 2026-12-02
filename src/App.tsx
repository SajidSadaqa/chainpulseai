import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppShell from './components/AppShell';
import { DashboardPage, CoinDetailPage, AnalyticsPage, SettingsPage } from './pages/Pages';
import { BlockchainPage } from './pages/BlockchainPage';
import { MlLabPage } from './pages/MlLabPage';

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
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}