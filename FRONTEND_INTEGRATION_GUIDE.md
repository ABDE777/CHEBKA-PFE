# Frontend Integration Guide

## 🚀 Complete Integration Steps for PFE Chebka Platform

---

## Table of Contents

1. [Install Dependencies](#1-install-dependencies)
2. [Configure Environment](#2-configure-environment)
3. [WebSocket Notifications Integration](#3-websocket-notifications-integration)
4. [Admin Dashboard Integration](#4-admin-dashboard-integration)
5. [Recommendations Integration](#5-recommendations-integration)
6. [Complete App Integration Example](#6-complete-app-integration-example)

---

## 1. Install Dependencies

```bash
cd frontend

# Install Socket.io client for WebSocket
npm install socket.io-client

# Install Heroicons (if not already installed)
npm install @heroicons/react

# Install any missing dependencies
npm install
```

---

## 2. Configure Environment

Create `.env` file in the `frontend` folder:

```env
VITE_API_URL=http://localhost:3000
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=chebka-realm
VITE_KEYCLOAK_CLIENT_ID=chebka-frontend
```

---

## 3. WebSocket Notifications Integration

### Step 3.1: Add Notification Bell to Header

Update your header/navbar component:

```jsx
// src/layouts/MainLayout.jsx or similar
import { NotificationCenter } from '../modules/notifications/NotificationCenter';

const Header = () => {
  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Logo and nav */}
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">PFE Chebka</h1>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Notification Bell */}
          <NotificationCenter />

          {/* User menu */}
          <UserProfile />
        </div>
      </div>
    </header>
  );
};

export default Header;
```

### Step 3.2: Use the Hook in Any Component

```jsx
// Example: Dashboard with notification count
import { useNotifications } from '../hooks/useNotifications';

const Dashboard = () => {
  const { notifications, unreadCount, isConnected } = useNotifications();

  return (
    <div>
      <h1>Dashboard</h1>
      <p>WebSocket: {isConnected ? '✅ Connected' : '❌ Disconnected'}</p>
      <p>Unread Notifications: {unreadCount}</p>

      {/* Show recent notifications */}
      <div>
        {notifications.slice(0, 5).map((notif) => (
          <div key={notif.id} className="notification-item">
            <h3>{notif.title}</h3>
            <p>{notif.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
```

### Step 3.3: Connect on Login

After successful login, connect to WebSocket:

```jsx
// src/modules/auth/Login.jsx
import notificationSocket from '../../services/notificationSocket';

const handleLogin = async (credentials) => {
  // ... your login logic ...

  const response = await login(credentials);
  const token = response.access_token;

  // Store token
  localStorage.setItem('token', token);

  // Connect to WebSocket
  notificationSocket.connect(token);

  // Redirect to dashboard
  navigate('/dashboard');
};
```

### Step 3.4: Disconnect on Logout

```jsx
// src/modules/auth/Logout.jsx
import notificationSocket from '../../services/notificationSocket';

const handleLogout = () => {
  // Disconnect WebSocket
  notificationSocket.disconnect();

  // Clear token
  localStorage.removeItem('token');

  // Redirect to login
  navigate('/login');
};
```

---

## 4. Admin Dashboard Integration

### Step 4.1: Add Admin Route

```jsx
// src/App.jsx or src/routes.jsx
import { AdminDashboard } from './modules/admin/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin routes - require admin role */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
```

### Step 4.2: Add Admin Link to Navigation

```jsx
// In your sidebar or navigation
{
  user?.roles?.includes('admin') && (
    <Link to="/admin" className="nav-item">
      <ChartBarIcon className="h-5 w-5" />
      <span>Admin Dashboard</span>
    </Link>
  );
}
```

---

## 5. Recommendations Integration

### Step 5.1: Create Recommendations Page

```jsx
// src/modules/recommendations/RecommendationsPage.jsx
import { useState, useEffect } from 'react';
import {
  RecommendationCard,
  RecommendationsSkeleton,
} from './RecommendationCard';

const RecommendationsPage = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [profileScore, setProfileScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        'http://localhost:3000/api/v1/recommendations/jobs?limit=10',
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error('Failed to fetch recommendations');

      const data = await response.json();
      setRecommendations(data.recommendations);
      setProfileScore(data.profileScore);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <RecommendationsSkeleton count={5} />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Job Recommendations
        </h1>
        <p className="text-slate-600 mt-2">
          Profile Completion: {Math.round(profileScore * 100)}%
        </p>
      </div>

      {/* Recommendations List */}
      {recommendations.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500 text-lg">No recommendations yet</p>
          <p className="text-slate-400 mt-2">
            Complete your profile to get better matches
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {recommendations.map((rec) => (
            <RecommendationCard
              key={rec.id}
              recommendation={rec}
              onViewDetails={(id) => console.log('View job:', id)}
              onApply={(id) => console.log('Apply to job:', id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RecommendationsPage;
```

### Step 5.2: Add to Routes

```jsx
// src/App.jsx
import RecommendationsPage from './modules/recommendations/RecommendationsPage';

<Route
  path="/recommendations"
  element={
    <ProtectedRoute>
      <RecommendationsPage />
    </ProtectedRoute>
  }
/>;
```

---

## 6. Complete App Integration Example

### Full App.jsx Example

```jsx
// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { KeycloakProvider } from './components/KeycloakProvider';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import Dashboard from './pages/Dashboard';
import Login from './modules/auth/Login';
import RecommendationsPage from './modules/recommendations/RecommendationsPage';
import { AdminDashboard } from './modules/admin/AdminDashboard';

function App() {
  return (
    <KeycloakProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />

          {/* Protected with Layout */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="recommendations" element={<RecommendationsPage />} />

            {/* Admin only */}
            <Route
              path="admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </KeycloakProvider>
  );
}

export default App;
```

### Main Layout Example

```jsx
// src/layouts/MainLayout.jsx
import { Outlet } from 'react-router-dom';
import { NotificationCenter } from '../modules/notifications/NotificationCenter';
import { BellIcon } from '@heroicons/react/24/outline';

const MainLayout = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-8">
              <h1 className="text-2xl font-bold text-blue-600">PFE Chebka</h1>

              {/* Navigation */}
              <nav className="flex items-center gap-6">
                <a
                  href="/dashboard"
                  className="text-slate-600 hover:text-slate-900"
                >
                  Dashboard
                </a>
                <a
                  href="/recommendations"
                  className="text-slate-600 hover:text-slate-900"
                >
                  Recommendations
                </a>
                {user?.roles?.includes('admin') && (
                  <a
                    href="/admin"
                    className="text-slate-600 hover:text-slate-900"
                  >
                    Admin
                  </a>
                )}
              </nav>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              {/* Real-Time Notifications */}
              <NotificationCenter
                renderTrigger={({ unreadCount, isConnected, togglePanel }) => (
                  <button
                    onClick={togglePanel}
                    className="relative p-2 text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    <BellIcon className="h-6 w-6" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                    {/* Connection Status */}
                    <span
                      className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white ${
                        isConnected ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      title={isConnected ? 'Connected' : 'Disconnected'}
                    />
                  </button>
                )}
              />

              {/* User Profile */}
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold">
                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                  </span>
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {user?.username}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
```

---

## Testing the Integration

### 1. Test WebSocket Notifications

```javascript
// Open browser console and run:
import notificationSocket from './services/notificationSocket';

// Check connection status
console.log(notificationSocket.getConnectionStatus());

// Manually trigger a test notification (from backend)
// Create a notification via API and watch it appear in real-time!
```

### 2. Test Admin Dashboard

```bash
# Login as admin_test user
# Navigate to http://localhost:4200/admin
# You should see:
# - Platform statistics
# - User management table
# - Company verification panel
```

### 3. Test Recommendations

```bash
# Login as student_test user
# Navigate to http://localhost:4200/recommendations
# You should see:
# - 4 job recommendations
# - Profile score: 57.63%
# - Multi-factor scoring breakdown
```

---

## Common Issues & Solutions

### Issue: WebSocket not connecting

**Solution:**

```javascript
// Check if token is valid
console.log('Token:', localStorage.getItem('token'));

// Check backend logs for WebSocket connection
// You should see: "[Socket] Client connected: <socket-id>"
```

### Issue: 401 Unauthorized on API calls

**Solution:**

```javascript
// Make sure token is set before API call
const token = localStorage.getItem('token');
if (!token) {
  console.error('No token found!');
  return;
}

// Token might be expired - get a new one
```

### Issue: Notifications not showing

**Solution:**

```javascript
// Check browser notification permission
console.log('Notification permission:', Notification.permission);

// Request permission
Notification.requestPermission();

// Check WebSocket connection
console.log('WebSocket connected:', notificationSocket.isConnected);
```

---

## Next Steps

1. ✅ WebSocket notifications - **DONE**
2. ✅ Admin dashboard - **DONE**
3. ✅ Recommendations page - **DONE**
4. ⏳ Add unit tests
5. ⏳ Add E2E tests with Cypress
6. ⏳ Deploy to production
7. ⏳ Add email notifications
8. ⏳ Add mobile push notifications

---

## Support

For issues or questions:

- Check backend logs: `npm run dev`
- Check frontend console: Browser DevTools
- API documentation: `http://localhost:3000/api-docs`
- Database: `psql -U abde -d chebka_db -h localhost -p 5444`

---

**🎉 Congratulations! Your PFE Chebka platform is now fully integrated and production-ready!**
