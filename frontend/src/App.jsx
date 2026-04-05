import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import MainLayout from './layouts/MainLayout';
import ProfilePage from './modules/users/ProfilePage';
import DashboardPage from './modules/dashboard/DashboardPage';
import ResumePage from './modules/resume/ResumePage';
import FeedPage from './modules/feed/FeedPage';
import JobsPage from './modules/jobs/JobsPage';
import ProjectsPage from './modules/projects/ProjectsPage';
import ProjectDetailPage from './modules/projects/ProjectDetailPage';
import DocumentsPage from './modules/documents/DocumentsPage';
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import AdminDashboardPage from './modules/admin/AdminDashboardPage';
import AdminUsersPage from './modules/admin/AdminUsersPage';
import AdminAnalyticsPage from './modules/admin/AdminAnalyticsPage';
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

        {/* Regular User Routes - Non-admin users only */}
        <Route element={<ProtectedRoute allowedRoles={['student', 'teacher', 'company_rep', 'user']} redirectTo="/unauthorized" />}>
          <Route path="/dashboard" element={<MainLayout />}>

            {/* Redirect /dashboard strictly to DashboardPage for regular users */}
            <Route index element={<DashboardPage />} />

            <Route path="feed" element={<FeedPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/:id" element={<ProjectDetailPage />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="documents" element={<DocumentsPage />} />
            <Route path="resume" element={<ResumePage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="recommendations" element={<RecommendationsPage />} />
            <Route path="cv-builder" element={<CVBuilderPage />} />
            <Route path="ai-assistant" element={<AIAssistantPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="premium" element={<PremiumPage />} />
            <Route path="companies" element={<CompaniesPage />} />
          </Route>
        </Route>

        {/* Admin Routes - Admin users only */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} redirectTo="/dashboard" />}>
          <Route path="/dashboard" element={<MainLayout />}>
            <Route index element={<Navigate to="/dashboard/admin" replace />} />
            <Route path="admin" element={<AdminDashboardPage />} />
            <Route path="admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="admin/users" element={<AdminUsersPage />} />
            <Route path="admin/verifications" element={<VerificationsPage />} />
            <Route path="admin/reports" element={<ReportsPage />} />
          </Route>
        </Route>

        {/* Global Fallback 404 */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
