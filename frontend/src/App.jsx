import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import MainLayout from './layouts/MainLayout';
import ProfilePage from './modules/users/ProfilePage';
import FeedPage from './modules/feed/FeedPage';
import JobsPage from './modules/jobs/JobsPage';
import ProjectsPage from './modules/projects/ProjectsPage';
import DocumentsPage from './modules/documents/DocumentsPage';
import LandingPage from './pages/LandingPage';
import AdminDashboardPage from './modules/admin/AdminDashboardPage';
import VerificationsPage from './modules/admin/VerificationsPage';
import ReportsPage from './modules/admin/ReportsPage';
import EventsPage from './modules/events/EventsPage';
import ChatPage from './modules/chat/ChatPage';
import RecommendationsPage from './modules/recommendations/RecommendationsPage';
import CVBuilderPage from './modules/cvbuilder/CVBuilderPage';
import AIAssistantPage from './modules/aiassistant/AIAssistantPage';
import SearchPage from './modules/search/SearchPage';
import PremiumPage from './modules/premium/PremiumPage';
import CompaniesPage from './modules/companies/CompaniesPage';
import AboutPage from './pages/AboutPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Zone */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/chat" element={<ChatPage />} />
        </Route>

        {/* Secure Application Zone */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<MainLayout />}>

            {/* Redirect /dashboard strictly to /dashboard/feed */}
            <Route index element={<Navigate to="/dashboard/feed" replace />} />

            <Route path="feed" element={<FeedPage />} />

            <Route path="projects" element={<ProjectsPage />} />

            <Route path="jobs" element={<JobsPage />} />

            <Route path="documents" element={<DocumentsPage />} />

            <Route path="profile" element={<ProfilePage />} />

            <Route path="events" element={<EventsPage />} />

            <Route path="chat" element={<ChatPage />} />

            <Route path="recommendations" element={<RecommendationsPage />} />

            <Route path="cv-builder" element={<CVBuilderPage />} />

            <Route path="ai-assistant" element={<AIAssistantPage />} />

            <Route path="search" element={<SearchPage />} />

            <Route path="premium" element={<PremiumPage />} />

            <Route path="companies" element={<CompaniesPage />} />

            {/* Admin Routes */}
            <Route path="admin" element={<AdminDashboardPage />} />
            <Route path="admin/verifications" element={<VerificationsPage />} />
            <Route path="admin/reports" element={<ReportsPage />} />

          </Route>
        </Route>

        {/* Global Fallback 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
