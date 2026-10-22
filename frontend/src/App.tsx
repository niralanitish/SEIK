import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AppLayout } from './components/layout/AppLayout';
import { InspectionResult } from './pages/InspectionResult';
// SEIK Pages
import { Dashboard } from './pages/Dashboard';
import { NewInspection } from './pages/NewInspection';
import { InspectionRunning } from './pages/InspectionRunning';
import { InspectionHistory } from './pages/InspectionHistory';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Main Application Layout */}
        <Route path="/" element={<AppLayout />}>
          
          {/* Default Route */}
          <Route
            index
            element={<Navigate to="/dashboard" replace />}
          />

          {/* Dashboard */}
          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          {/* Inspection */}
          <Route
            path="inspection/new"
            element={<NewInspection />}
          />

          <Route
            path="inspection/running"
            element={<InspectionRunning />}
          />
          <Route
            path="inspection/result"
            element={<InspectionResult />}
          />
          <Route
            path="history"
            element={<InspectionHistory />}
          />
          {/* Fallback */}
          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
