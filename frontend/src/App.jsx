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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        {/* Public Zone */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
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

          </Route>
        </Route>

        {/* Global Fallback 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
