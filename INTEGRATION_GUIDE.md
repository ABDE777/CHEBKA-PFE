# 🚀 Quick Integration Guide

**Purpose:** Step-by-step guide to integrate all new features into your existing PFE Chebka platform.

---

## ⚡ Quick Start (5 Minutes)

### 1. Run Database Migrations

```bash
cd backend

# Apply performance indexes
psql -U postgres -d pfe_db -f prisma/migrations/002_add_performance_indexes.sql

# Apply new tables
psql -U postgres -d pfe_db -f prisma/migrations/003_add_missing_tables.sql
```

### 2. Install Dependencies (if needed)

```bash
# Backend
npm install redis @prisma/client zod

# Frontend (already installed)
npm install react-icons
```

### 3. Update Prisma Schema

Add to `backend/prisma/schema.prisma`:

```prisma
// Add to Notification model
model notifications {
  // ... existing fields
  data_json Json? @db.Json  // NEW: Store notification data
}

// New table for notification preferences
model notification_preferences {
  user_id     String  @id @unique
  project     Boolean @default(true)
  job         Boolean @default(true)
  document    Boolean @default(true)
  message     Boolean @default(true)
  application Boolean @default(true)
  profile     Boolean @default(true)
  created_at  DateTime @default(now())
  updated_at  DateTime @updatedAt

  users users @relation(fields: [user_id], references: [id])
}
```

Then run:

```bash
npx prisma generate
npx prisma db push
```

---

## 🔌 Backend Integration

### 1. Enhanced Recommendations

**File:** `backend/src/modules/recommendations/recommendation.routes.js`

```javascript
import express from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { getRecommendedJobsForUser } from './recommendation.service.js';
import { cache } from '../../middlewares/cache.js';

const router = express.Router();

// Get job recommendations (cached for 5 minutes)
router.get('/jobs', authenticate, cache(300), async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const result = await getRecommendedJobsForUser(req.user.id, limit);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Get project recommendations
router.get('/projects', authenticate, cache(300), async (req, res) => {
  // Similar implementation
});

export default router;
```

**Register routes in `backend/src/routes/index.js`:**

```javascript
import recommendationRoutes from '../modules/recommendations/recommendation.routes.js';

app.use('/api/v1/recommendations', recommendationRoutes);
```

---

### 2. Notification System

**File:** `backend/src/modules/notifications/notification.routes.js`

```javascript
import express from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import {
  getUserNotifications,
  readNotification,
  readAllNotifications,
  sendNotification,
} from './notification.service.js';

const router = express.Router();

// Get notifications
router.get('/', authenticate, async (req, res) => {
  const { page = 1, limit = 20, unreadOnly = false, type } = req.query;

  const result = await getUserNotifications(req.user.id, {
    page: parseInt(page),
    limit: parseInt(limit),
    unreadOnly: unreadOnly === 'true',
    type,
  });

  res.json(result);
});

// Mark as read
router.put('/:id/read', authenticate, async (req, res) => {
  const notification = await readNotification(req.params.id, req.user.id);
  res.json({ success: true, data: notification });
});

// Mark all as read
router.put('/read-all', authenticate, async (req, res) => {
  const result = await readAllNotifications(req.user.id);
  res.json({ success: true, count: result.count });
});

export default router;
```

**Use notification emitter in your services:**

```javascript
// Example: In project.service.js when inviting a user
import { emitNotification } from '../notifications/notification.emitter.js';

export const inviteUserToProject = async (projectId, userId, inviterId) => {
  // ... your existing logic

  // Send notification
  await emitNotification('project.invited', {
    userId,
    projectName: project.title,
    inviterName: inviter.username,
    projectId,
  });

  return result;
};
```

---

### 3. Hybrid RAG Search

**File:** `backend/src/modules/chat/aiAssistant.controller.js`

```javascript
import { retrieveContext, classifyQueryIntent } from './rag.service.js';

export const queryDocuments = async (req, res) => {
  try {
    const {
      query,
      documentIds,
      useHybrid = true,
      rerank = true,
      limit = 5,
    } = req.body;

    const context = await retrieveContext(query, req.user.id, {
      documentIds,
      useHybrid,
      rerank,
      limit,
    });

    res.json({
      success: true,
      data: {
        context,
        intent: classifyQueryIntent(query),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
```

---

### 4. Add Validation to Routes

**Example with projects:**

```javascript
import { validateRequest } from '../../middlewares/validateRequest.js';
import {
  createProjectSchema,
  updateProjectSchema,
} from './project.validation.js';

router.post(
  '/',
  authenticate,
  validateRequest(createProjectSchema),
  createProject
);

router.put(
  '/:id',
  authenticate,
  validateRequest(updateProjectSchema),
  updateProject
);
```

---

### 5. Enable Redis Caching

**File:** `backend/src/app.js` or `server.js`

```javascript
import { initializeRedis } from './config/redis.js';

// Initialize Redis on startup
await initializeRedis();
```

**Use cache middleware:**

```javascript
import { cache } from './middlewares/cache.js';

// Cache for 5 minutes
router.get('/jobs', authenticate, cache(300), getJobs);

// Cache for 1 hour
router.get('/categories', cache(3600), getCategories);

// Don't cache user-specific data
router.get('/profile/me', authenticate, getProfile);
```

---

## 🎨 Frontend Integration

### 1. Add Analytics to Dashboard

**File:** `frontend/src/modules/dashboard/DashboardPage.jsx`

```jsx
import {
  StatsGrid,
  ProfileProgress,
  AnalyticsSkeleton,
} from './AnalyticsCards';

const DashboardPage = () => {
  const { data: profile, isLoading } = useGetProfileQuery();

  if (isLoading) return <AnalyticsSkeleton />;

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <StatsGrid
        stats={{
          totalApplications: activity?.jobApplications?.length || 0,
          profileScore: profile?.completeness || 0,
          jobMatches: recommendations?.length || 0,
          connections: profile?.connections || 0,
        }}
      />

      {/* Profile Progress */}
      <ProfileProgress
        score={profile?.completeness || 0}
        missingFields={profile?.missingFields || []}
      />

      {/* Your existing dashboard content */}
    </div>
  );
};
```

---

### 2. Add Recommendations Page

**File:** `frontend/src/modules/recommendations/RecommendationsPage.jsx`

```jsx
import React from 'react';
import { useGetRecommendationsQuery } from './recommendationsApiSlice';
import { RecommendationsList } from './RecommendationCard';

const RecommendationsPage = () => {
  const { data, isLoading } = useGetRecommendationsQuery({ limit: 10 });

  return (
    <div className="container mx-auto px-4 py-8">
      <RecommendationsList
        recommendations={data?.data?.recommendations || []}
        type="job"
        isLoading={isLoading}
      />
    </div>
  );
};

export default RecommendationsPage;
```

**API Slice:**

**File:** `frontend/src/modules/recommendations/recommendationsApiSlice.js`

```javascript
import { apiSlice } from '../../app/apiSlice';

export const recommendationsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRecommendations: builder.query({
      query: ({ limit = 10 }) => `/recommendations/jobs?limit=${limit}`,
      providesTags: ['Recommendations'],
    }),
  }),
});

export const { useGetRecommendationsQuery } = recommendationsApiSlice;
```

---

### 3. Add Notification Center

**File:** `frontend/src/layouts/MainLayout.jsx` (header)

```jsx
import { useState } from 'react';
import { NotificationBell } from '../modules/notifications/NotificationCenter';
import NotificationCenterPanel from '../modules/notifications/NotificationCenterPanel';

const MainLayout = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const { data: notifications } = useGetNotificationsQuery({
    unreadOnly: true,
  });

  const unreadCount = notifications?.filter((n) => !n.is_read).length || 0;

  return (
    <header>
      {/* Your existing header */}
      <NotificationBell
        unreadCount={unreadCount}
        onClick={() => setShowNotifications(!showNotifications)}
      />

      {showNotifications && (
        <NotificationCenterPanel onClose={() => setShowNotifications(false)} />
      )}
    </header>
  );
};
```

**Notifications API Slice:**

**File:** `frontend/src/modules/notifications/notificationsApiSlice.js`

```javascript
import { apiSlice } from '../../app/apiSlice';

export const notificationsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query({
      query: ({ page = 1, limit = 20, unreadOnly = false }) =>
        `/notifications?page=${page}&limit=${limit}&unreadOnly=${unreadOnly}`,
      providesTags: ['Notifications'],
    }),
    markAsRead: builder.mutation({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'PUT',
      }),
      invalidatesTags: ['Notifications'],
    }),
    markAllAsRead: builder.mutation({
      query: () => ({
        url: '/notifications/read-all',
        method: 'PUT',
      }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} = notificationsApiSlice;
```

---

### 4. WebSocket Integration

**File:** `frontend/src/services/socket.js`

```javascript
import { io } from 'socket.io-client';

const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', {
  auth: {
    token: localStorage.getItem('token'),
  },
});

// Listen for notifications
socket.on('notification:new', (notification) => {
  // Update Redux store or show toast
  console.log('New notification:', notification);

  // Show browser notification
  if (Notification.permission === 'granted') {
    new Notification(notification.title, {
      body: notification.message,
      icon: '/favicon.svg',
    });
  }
});

export default socket;
```

**Request notification permission:**

```javascript
// In your App.jsx or main component
useEffect(() => {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}, []);
```

---

## 🧪 Testing

### Test Recommendations

```bash
curl -X GET "http://localhost:3000/api/v1/recommendations/jobs?limit=5" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test Notifications

```bash
# Get notifications
curl -X GET "http://localhost:3000/api/v1/notifications?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Mark as read
curl -X PUT "http://localhost:3000/api/v1/notifications/NOTIFICATION_ID/read" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test RAG Search

```bash
curl -X POST "http://localhost:3000/api/v1/rag/query" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is my JavaScript experience?",
    "limit": 5,
    "useHybrid": true
  }'
```

---

## 📚 Documentation References

- **API Documentation:** `backend/API_DOCUMENTATION.md`
- **Quick Start:** `QUICK_START.md`
- **Phase 1 Details:** `IMPLEMENTATION_SUMMARY.md`
- **Phase 2 Details:** `PHASE2_SUMMARY.md`
- **Complete Summary:** `COMPLETE_SUMMARY.md`
- **This Guide:** `INTEGRATION_GUIDE.md`

---

## 🆘 Troubleshooting

### Redis Connection Error

```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# Start Redis (Windows)
redis-server

# Start Redis (Linux/Mac)
sudo service redis-server start
```

### Database Migration Error

```bash
# Check connection
psql -U postgres -d pfe_db -c "SELECT 1"

# Check existing indexes
SELECT indexname FROM pg_indexes WHERE schemaname = 'public';
```

### WebSocket Not Connecting

```javascript
// Check browser console for errors
// Verify token is being sent
console.log('Token:', localStorage.getItem('token'));

// Check server logs for connection attempts
```

### Recommendations Returning Empty

```javascript
// Check profile completeness
const completeness = await getProfileCompleteness(userId);
console.log('Profile score:', completeness.overall);
// Must be >= 0.3 (30%)

// Check if user has skills
console.log('Skills:', user.user_skills.length);
```

---

## ✅ Integration Checklist

- [ ] Run database migrations
- [ ] Update Prisma schema
- [ ] Register new routes
- [ ] Add notification emitter to services
- [ ] Enable Redis caching
- [ ] Integrate frontend components
- [ ] Set up WebSocket connection
- [ ] Test all endpoints
- [ ] Verify real-time notifications
- [ ] Check recommendation quality
- [ ] Monitor cache hit rates
- [ ] Test on mobile devices

---

## 🎯 Next Steps

1. **Week 1:** Complete backend integration and testing
2. **Week 2:** Build frontend UI and connect APIs
3. **Week 3:** User acceptance testing
4. **Week 4:** Production deployment and monitoring

---

**Need Help?** Check the detailed documentation files or review the code examples in this guide.

**Good luck with your integration! 🚀**
