# Quick Start Guide - Platform Enhancements

## 🚀 How to Use New Features

### 1. Database Setup

Run the new migrations to add indexes and tables:

```bash
# Navigate to backend
cd backend

# Apply migrations
npx prisma db execute --file ./prisma/migrations/002_add_performance_indexes.sql
npx prisma db execute --file ./prisma/migrations/003_add_missing_tables.sql

# Or with psql directly
psql -U postgres -d chebka_db -f prisma/migrations/002_add_performance_indexes.sql
psql -U postgres -d chebka_db -f prisma/migrations/003_add_missing_tables.sql
```

---

### 2. Using Validation Schemas

Import and apply validation to your routes:

```javascript
// backend/src/modules/projects/project.routes.js
import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validateRequest } from '../../middlewares/validateRequest.js';
import {
  createProjectSchema,
  updateProjectSchema,
  createTaskSchema,
} from './project.validation.js';
import * as projectController from './project.controller.js';

const router = Router();

// Apply validation to routes
router.post(
  '/',
  authenticate,
  validateRequest(createProjectSchema),
  projectController.create
);
router.patch(
  '/:id',
  authenticate,
  validateRequest(updateProjectSchema),
  projectController.update
);
router.post(
  '/:id/tasks',
  authenticate,
  validateRequest(createTaskSchema),
  projectController.createTask
);

export default router;
```

---

### 3. Using Cache Middleware

Add caching to frequently accessed endpoints:

```javascript
// backend/src/modules/jobs/job.routes.js
import { Router } from 'express';
import { cache, CACHE_TTL } from '../../middlewares/cache.js';
import * as jobController from './job.controller.js';

const router = Router();

// Cache public job listings for 15 minutes
router.get('/', cache(CACHE_TTL.LONG), jobController.list);

// Cache single job for 1 hour
router.get('/:id', cache(CACHE_TTL.VERY_LONG), jobController.getById);

// Don't cache user-specific or mutation endpoints
router.post('/', jobController.create);

export default router;
```

**Invalidate cache after mutations**:

```javascript
import { invalidateResourceCache } from '../../middlewares/cache.js';

export const createJob = async (req, res) => {
  const job = await jobService.create(req.body);

  // Invalidate job listings cache
  await invalidateResourceCache('jobs');

  res.status(201).json(job);
};
```

---

### 4. Using Recommendation Engines

Get personalized recommendations:

```javascript
// backend/src/modules/recommendations/recommendation.controller.js
import { getRecommendedProjectsForUser } from './engines/userProject.engine.js';
import {
  getRecommendedUsersForCollaboration,
  getMentorRecommendations,
} from './engines/userUser.engine.js';

export const getProjectRecommendations = async (req, res) => {
  const userId = req.user.id;
  const limit = parseInt(req.query.limit) || 10;

  const recommendations = await getRecommendedProjectsForUser(userId, limit);

  res.json(recommendations);
};

export const getUserRecommendations = async (req, res) => {
  const userId = req.user.id;
  const limit = parseInt(req.query.limit) || 10;

  const recommendations = await getRecommendedUsersForCollaboration(
    userId,
    limit
  );

  res.json(recommendations);
};

export const getMentorRecommendations = async (req, res) => {
  const userId = req.user.id;
  const limit = parseInt(req.query.limit) || 5;

  const recommendations = await getMentorRecommendations(userId, limit);

  res.json(recommendations);
};
```

---

### 5. Using Message Service

Complete chat functionality:

```javascript
// backend/src/modules/chat/chat.controller.js
import * as messageService from './message.service.js';

export const sendMessage = async (req, res) => {
  const { chatroomId } = req.params;
  const { content, messageType, replyToId } = req.body;
  const senderId = req.user.id;

  const message = await messageService.sendMessage(
    chatroomId,
    senderId,
    content,
    {
      messageType,
      replyToId,
    }
  );

  res.status(201).json(message);
};

export const getMessages = async (req, res) => {
  const { chatroomId } = req.params;
  const userId = req.user.id;
  const { limit, cursor, before } = req.query;

  const messages = await messageService.getChatroomMessages(
    chatroomId,
    userId,
    {
      limit: parseInt(limit) || 50,
      cursor,
      before: before === 'true',
    }
  );

  res.json(messages);
};

export const searchMessages = async (req, res) => {
  const { chatroomId } = req.params;
  const { query, limit } = req.query;

  const messages = await messageService.searchMessages(
    chatroomId,
    req.user.id,
    query,
    {
      limit: parseInt(limit) || 20,
    }
  );

  res.json(messages);
};
```

---

### 6. Using Scoring Functions

Direct access to scoring algorithms:

```javascript
import { calculateProfileCompletenessScore } from './scorers/profile.scorer.js';
import { calculateExperienceScore } from './scorers/experience.scorer.js';

// Check user profile completeness
export const getProfileStatus = async (req, res) => {
  const user = await prisma.users.findUnique({
    where: { id: req.user.id },
    include: {
      profiles: true,
      user_skills: { include: { skills: true } },
      user_soft_skills: { include: { soft_skills: true } },
      experiences: true,
      education: true,
      documents: true,
    },
  });

  const profileScore = calculateProfileCompletenessScore(user);

  res.json({
    score: profileScore.overall,
    breakdown: profileScore.breakdown,
    missingFields: profileScore.missingFields,
    isComplete: profileScore.overall > 0.8,
  });
};
```

---

## 🔧 Integration Checklist

### Backend Routes to Update

- [ ] Add validation to all project routes
- [ ] Add validation to all user routes
- [ ] Add validation to all chat routes
- [ ] Add validation to all job routes
- [ ] Add caching to GET endpoints
- [ ] Add cache invalidation to POST/PATCH/DELETE endpoints
- [ ] Integrate recommendation engines into recommendation routes
- [ ] Add message service endpoints to chat routes

### Frontend Updates

- [ ] Display profile completeness score
- [ ] Show missing fields to users
- [ ] Add recommendation cards with explanations
- [ ] Implement message search UI
- [ ] Add pinned messages section
- [ ] Show unread message counts
- [ ] Add bookmark functionality
- [ ] Implement skill endorsements
- [ ] Add project reviews/ratings UI

---

## 📊 Testing New Features

### Test Recommendation Engines

```bash
# Get project recommendations
curl -X GET http://localhost:3000/api/v1/recommendations/projects \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get user recommendations
curl -X GET http://localhost:3000/api/v1/recommendations/users \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get mentor recommendations
curl -X GET http://localhost:3000/api/v1/recommendations/mentors \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test Message Service

```bash
# Send message
curl -X POST http://localhost:3000/api/v1/chat/rooms/:chatroomId/messages \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Hello team!",
    "messageType": "text"
  }'

# Get messages
curl -X GET http://localhost:3000/api/v1/chat/rooms/:chatroomId/messages?limit=50 \
  -H "Authorization: Bearer YOUR_TOKEN"

# Search messages
curl -X GET "http://localhost:3000/api/v1/chat/rooms/:chatroomId/messages/search?query=deadline" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test Cache

```bash
# First request (cache miss)
curl -I http://localhost:3000/api/v1/jobs
# Look for: X-Cache: MISS

# Second request (cache hit)
curl -I http://localhost:3000/api/v1/jobs
# Look for: X-Cache: HIT
```

---

## 🎯 Priority Next Steps

### 1. Integrate Validation (1 hour)

Add `validateRequest()` middleware to all routes using the new schemas.

### 2. Add Caching (2 hours)

Apply cache middleware to high-traffic GET endpoints.

### 3. Update Recommendation Routes (2 hours)

Wire up the new recommendation engines to API endpoints.

### 4. Add Message Endpoints (3 hours)

Create routes for all message service functions.

### 5. Frontend Integration (1-2 days)

Update UI to use new features and display recommendations.

---

## 🐛 Troubleshooting

### Cache Not Working

```bash
# Check Redis connection
redis-cli ping
# Should return: PONG

# Check cache keys
redis-cli keys "cache:*"

# Clear cache
redis-cli keys "cache:*" | xargs redis-cli del
```

### Validation Errors

- Check that Zod is imported: `import { z } from 'zod'`
- Ensure `validateRequest` middleware is correctly imported
- Check request body matches schema structure

### Database Indexes Not Used

```sql
-- Check if indexes exist
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'projects';

-- Analyze query plan
EXPLAIN ANALYZE
SELECT * FROM projects
WHERE status = 'active'
ORDER BY created_at DESC;
```

---

## 📞 Need Help?

Refer to:

- **IMPLEMENTATION_SUMMARY.md** - Detailed implementation documentation
- **Platform_Enhancement_Plan_e1770e6d.md** - Full enhancement plan
- **Inline code comments** - Each file has detailed documentation

---

**Last Updated**: April 6, 2026  
**Version**: 1.0.0
