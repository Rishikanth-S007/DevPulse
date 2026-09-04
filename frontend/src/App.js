import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Import your page & layout components
import MainLayout from './components/MainLayout'; // Adjust paths as per your project structure
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RepositoryManagement from './pages/RepositoryManagement';
import CommitActivity from './pages/CommitActivity';
import PullRequestDashboard from './pages/PullRequestDashboard';
import IssueTracker from './pages/IssueTracker';
import ProductivityScore from './pages/ProductivityScore';
import ReportsPage from './pages/ReportsPage';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Dashboard Routes inside MainLayout */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/repositories" replace />} />
          <Route path="repositories" element={<RepositoryManagement />} />
          <Route path="commits" element={<CommitActivity />} />
          <Route path="pull-requests" element={<PullRequestDashboard />} />
          <Route path="issues" element={<IssueTracker />} />
          <Route path="productivity" element={<ProductivityScore />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="admin" element={<AdminDashboard />} />
        </Route>

        {/* Fallback Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;