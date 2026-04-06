# Chebka PFE Platform - API Documentation

**Version:** 2.0.0  
**Base URL:** `http://localhost:3000/api/v1`  
**Authentication:** Bearer Token (Keycloak JWT)

---

## Table of Contents

- [Authentication](#authentication)
- [Recommendations API](#recommendations-api)
- [Notifications API](#notifications-api)
- [Messages API](#messages-api)
- [RAG Search API](#rag-search-api)
- [Profile API](#profile-api)
- [Projects API](#projects-api)
- [Cache Management](#cache-management)
- [WebSocket Events](#websocket-events)

---

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

Obtain tokens via Keycloak OAuth2 flow.

---

## Recommendations API

### Get Job Recommendations

**Endpoint:** `GET /recommendations/jobs`

**Description:** Returns personalized job recommendations using multi-factor scoring algorithm.

**Scoring Breakdown:**

- Skills matching: 30%
- Experience relevance: 25%
- Semantic similarity: 25%
- Recency bonus: 10%
- Profile quality: 10%

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | integer | 10 | Number of recommendations (1-50) |

**Response:**

```json
{
  "profileComplete": true,
  "profileScore": 0.75,
  "totalMatches": 8,
  "recommendations": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "score": 0.85,
      "explanation": "Excellent skill match (83%). Key skills: React, Node.js. Your experience level is a great fit at TechCorp",
      "breakdown_json": {
        "skills": {
          "score": 0.9,
          "matched": 5,
          "required": 6,
          "matched_names": ["React", "Node.js", "TypeScript"]
        },
        "experience": {
          "score": 0.8,
          "years": 3
        },
        "semantic": {
          "score": 0.82
        },
        "recency": {
          "score": 0.95
        },
        "profile_quality": {
          "score": 0.75
        }
      },
      "job_offers": {
        /* full job object */
      }
    }
  ],
  "missingFields": []
}
```

**Requirements:** Minimum 30% profile completion.

---

### Get Project Recommendations

**Endpoint:** `GET /recommendations/projects`

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | integer | 10 | Number of recommendations |

**Response:** Same structure as job recommendations.

---

### Get Collaborator Recommendations

**Endpoint:** `GET /recommendations/collaborators`

**Description:** Find potential collaborators, mentors, or mentees.

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | integer | 10 | Number of recommendations |
| type | string | collaborator | Type: `collaborator`, `mentor`, `mentee` |

**Scoring Factors:**

- Complementary skills
- Shared interests
- Experience compatibility
- Geographic proximity
- Activity levels

---

## Notifications API

### Get Notifications

**Endpoint:** `GET /notifications`

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | integer | 1 | Page number |
| limit | integer | 20 | Items per page (max 100) |
| unreadOnly | boolean | false | Filter unread only |
| type | string | - | Filter by type: `project`, `job`, `document`, `message`, `application`, `profile` |

**Response:**

```json
{
  "notifications": [
    {
      "id": "uuid",
      "type": "project",
      "title": "New Project Invitation",
      "message": "You've been invited to join 'AI Platform' by John Doe",
      "is_read": false,
      "data_json": {
        "projectName": "AI Platform",
        "inviterName": "John Doe"
      },
      "created_at": "2026-04-06T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3,
    "hasNext": true
  }
}
```

---

### Mark Notification as Read

**Endpoint:** `PUT /notifications/{id}/read`

**Response:** `200 OK`

---

### Mark All as Read

**Endpoint:** `PUT /notifications/read-all`

**Response:**

```json
{
  "count": 15
}
```

---

### Get Notification Preferences

**Endpoint:** `GET /notifications/preferences`

**Response:**

```json
{
  "user_id": "uuid",
  "project": true,
  "job": true,
  "document": true,
  "message": true,
  "application": true,
  "profile": true
}
```

---

### Update Notification Preferences

**Endpoint:** `PUT /notifications/preferences`

**Request Body:**

```json
{
  "project": true,
  "job": true,
  "document": false,
  "message": true,
  "application": true,
  "profile": false
}
```

---

### Create Notification (Internal)

**Endpoint:** `POST /notifications`

**Request Body:**

```json
{
  "template": "project_invite",
  "data": {
    "projectName": "AI Platform",
    "inviterName": "John Doe"
  },
  "relatedEntityType": "project",
  "relatedEntityId": "uuid"
}
```

**Available Templates:**

- `project_invite` - Project invitations
- `job_match` - Job recommendations
- `document_processed` - Document processing complete
- `message_received` - New chat message
- `application_status` - Job application status change
- `profile_milestone` - Profile completion milestone

---

## Messages API

### Get Messages

**Endpoint:** `GET /chat/rooms/{roomId}/messages`

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| cursor | string | - | Pagination cursor |
| limit | integer | 50 | Messages per page (max 100) |

**Response:**

```json
{
  "messages": [
    {
      "id": "uuid",
      "chatroom_id": "uuid",
      "sender_id": "uuid",
      "content": "Hello!",
      "message_type": "text",
      "is_pinned": false,
      "reply_to_id": null,
      "created_at": "2026-04-06T10:00:00Z",
      "users": {
        "id": "uuid",
        "username": "johndoe",
        "profiles": {
          "first_name": "John",
          "last_name": "Doe",
          "avatar_url": "https://..."
        }
      }
    }
  ],
  "pagination": {
    "cursor": "eyJpZCI6InV1aWQiLCJjcmVhdGVkX2F0IjoiLi4uIn0=",
    "hasNext": true,
    "total": 150
  }
}
```

---

### Send Message

**Endpoint:** `POST /chat/rooms/{roomId}/messages`

**Request Body:**

```json
{
  "content": "Hello everyone!",
  "messageType": "text",
  "replyToId": "uuid" // optional
}
```

**Message Types:**

- `text` - Plain text message
- `image` - Image message
- `file` - File attachment
- `system` - System notification

**Response:** `201 Created` with message object

---

### Get Single Message

**Endpoint:** `GET /chat/rooms/{roomId}/messages/{messageId}`

---

### Delete Message

**Endpoint:** `DELETE /chat/rooms/{roomId}/messages/{messageId}`

**Note:** Soft delete (sets `deleted_at` timestamp)

---

### Pin Message

**Endpoint:** `POST /chat/rooms/{roomId}/messages/{messageId}/pin`

---

## RAG Search API

### Query Documents (Hybrid Search)

**Endpoint:** `POST /rag/query`

**Description:** Perform hybrid semantic search across user documents combining vector similarity and keyword matching.

**Request Body:**

```json
{
  "query": "What is my JavaScript experience?",
  "documentIds": ["uuid1", "uuid2"], // optional, filter specific documents
  "useHybrid": true,
  "rerank": true,
  "limit": 5
}
```

**Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| query | string | - | Search query (3-500 chars) |
| documentIds | array | [] | Filter by document IDs |
| useHybrid | boolean | true | Use hybrid search (vector + keyword) |
| rerank | boolean | true | Apply intelligent reranking |
| limit | integer | 5 | Results count (1-20) |

**Response:**

```json
[
  {
    "document_id": "uuid",
    "chunk_index": 3,
    "content": "I have 3 years of experience with JavaScript...",
    "similarity": 0.85,
    "vector_score": 0.88,
    "keyword_score": 0.82,
    "final_score": 0.86,
    "filename": "CV_2026.pdf"
  }
]
```

**Search Modes:**

1. **Hybrid (default):** 60% vector + 40% keyword with reranking
2. **Vector only:** Set `useHybrid: false`
3. **No reranking:** Set `rerank: false`

---

### Classify Query Intent

**Endpoint:** `POST /rag/classify`

**Request Body:**

```json
{
  "query": "What programming languages do I know?"
}
```

**Response:**

```json
{
  "intent": "skills",
  "query": "What programming languages do I know?"
}
```

**Intent Types:**

- `skills` - Programming languages, tools, technologies
- `experience` - Work history, roles, positions
- `education` - Degrees, universities, studies
- `contact` - Email, phone, address, location
- `summary` - Overview, background, about
- `improvement` - Suggestions, reviews, enhancements
- `general` - Other queries

---

## Profile API

### Get Profile

**Endpoint:** `GET /profiles/me`

---

### Get Profile Completeness

**Endpoint:** `GET /profiles/completeness`

**Description:** Returns detailed profile completeness breakdown.

**Response:**

```json
{
  "overall": 0.75,
  "breakdown": {
    "profile": 1.0,
    "skills": 0.8,
    "experience": 0.6,
    "education": 1.0,
    "documents": 0.5,
    "social": 0.4
  },
  "missingFields": ["LinkedIn profile", "GitHub profile"]
}
```

**Scoring Weights:**

- Basic profile: 20%
- Skills (technical + soft): 30%
- Experience: 20%
- Education: 10%
- Documents: 15%
- Social links: 5%

---

## Projects API

### Create Project

**Endpoint:** `POST /projects`

**Validation Rules:**

- `title`: 5-255 characters
- `description`: 20-5000 characters (optional)
- `status`: `draft`, `active`, `recruiting`, `completed`, `on-hold`
- `budget_total`: non-negative number
- `tags`: max 10 tags, each max 50 chars
- `start_date` / `end_date`: valid dates, end must be after start

**Request Body:**

```json
{
  "title": "AI-Powered Recommendation System",
  "description": "Building an intelligent recommendation platform...",
  "status": "active",
  "budget_total": 5000,
  "tags": ["AI", "Machine Learning", "React"],
  "start_date": "2026-04-01",
  "end_date": "2026-12-31"
}
```

**Error Response (400):**

```json
{
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "statusCode": 400,
    "details": [
      {
        "field": "title",
        "message": "Title must be at least 5 characters"
      }
    ]
  }
}
```

---

## Cache Management

### Get Cache Stats (Admin)

**Endpoint:** `GET /cache/stats`

**Response:**

```json
{
  "hitRate": 0.85,
  "totalKeys": 1234,
  "memoryUsed": "45.2 MB",
  "uptime": "7d 14h 32m"
}
```

---

### Clear Cache (Admin)

**Endpoint:** `POST /cache/clear`

**Request Body:**

```json
{
  "pattern": "recommendations:*" // optional
}
```

**Response:**

```json
{
  "cleared": 156
}
```

---

## WebSocket Events

### Connection

```javascript
const socket = io('http://localhost:3000', {
  auth: { token: 'your-jwt-token' },
});
```

### Events Received

#### `notification:new`

Emitted when a new notification is created.

**Payload:**

```json
{
  "id": "uuid",
  "type": "project",
  "title": "New Project Invitation",
  "message": "You've been invited to join 'AI Platform'",
  "data": {
    "projectName": "AI Platform",
    "inviterName": "John Doe"
  },
  "createdAt": "2026-04-06T10:00:00Z"
}
```

**Example Usage:**

```javascript
socket.on('notification:new', (notification) => {
  console.log('New notification:', notification.title);
  // Update UI, show toast, etc.
});
```

---

## Error Handling

All errors follow a consistent format:

```json
{
  "error": {
    "message": "Human-readable error message",
    "code": "ERROR_CODE",
    "statusCode": 400,
    "details": [] // optional validation details
  }
}
```

### Common Error Codes

| Code                  | Status | Description               |
| --------------------- | ------ | ------------------------- |
| `UNAUTHORIZED`        | 401    | Missing or invalid token  |
| `FORBIDDEN`           | 403    | Insufficient permissions  |
| `VALIDATION_ERROR`    | 400    | Request validation failed |
| `NOT_FOUND`           | 404    | Resource not found        |
| `RATE_LIMIT_EXCEEDED` | 429    | Too many requests         |
| `INTERNAL_ERROR`      | 500    | Server error              |

---

## Rate Limiting

| Endpoint Category | Limit       |
| ----------------- | ----------- |
| General API       | 100 req/min |
| Search            | 30 req/min  |
| Document upload   | 10 req/min  |
| Authentication    | 20 req/min  |

Rate limit headers included in responses:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1617712800
```

---

## Caching

Cache headers included in responses:

```
X-Cache: HIT  // or MISS
X-Cache-TTL: 300
```

Cache is automatically invalidated on:

- Data mutations (POST, PUT, DELETE)
- Manual cache clear
- TTL expiration

---

## Code Examples

### JavaScript/Node.js

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

// Get job recommendations
const { data } = await api.get('/recommendations/jobs', {
  params: { limit: 10 },
});

console.log(`Found ${data.totalMatches} job matches`);
data.recommendations.forEach((rec) => {
  console.log(
    `${rec.job_offers.title} - Score: ${(rec.score * 100).toFixed(1)}%`
  );
});
```

### Python

```python
import requests

headers = {'Authorization': f'Bearer {token}'}

# Get recommendations
response = requests.get(
    'http://localhost:3000/api/v1/recommendations/jobs',
    headers=headers,
    params={'limit': 10}
)

data = response.json()
print(f"Profile score: {data['profileScore']:.0%}")
print(f"Found {data['totalMatches']} matches")
```

### cURL

```bash
# Get recommendations
curl -X GET "http://localhost:3000/api/v1/recommendations/jobs?limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Send message
curl -X POST "http://localhost:3000/api/v1/chat/rooms/ROOM_ID/messages" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content": "Hello!", "messageType": "text"}'

# Query documents
curl -X POST "http://localhost:3000/api/v1/rag/query" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query": "My JavaScript experience", "limit": 5}'
```

---

## Migration Notes

### From v1 to v2

**Breaking Changes:**

- Notification endpoint now uses templates instead of raw title/message
- Recommendation responses include detailed `breakdown_json`
- Message pagination uses cursor-based instead of offset-based

**New Features:**

- Hybrid RAG search with reranking
- Multi-factor recommendation scoring
- Notification preferences
- Profile completeness scoring
- Redis caching layer
- Zod validation on all endpoints

---

## Support

- **Documentation:** See QUICK_START.md for integration examples
- **Issues:** Report bugs via project issue tracker
- **Email:** api-support@chebka-pfe.com
