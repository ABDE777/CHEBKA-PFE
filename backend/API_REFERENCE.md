# 📘 Chebka PFE - Technical API Reference

This document provides a comprehensive overview of the Chebka PFE Backend API, based on real-world validation results from the internal smoke test suite.

## 🔐 Authentication & Identity

The platform uses **Keycloak** for OpenID Connect (OIDC) authentication. All protected endpoints require a `Bearer <token>` in the `Authorization` header.

### 🔌 Getting a Token (Development)
In development, you can use the `scripts/get_tokens.js` utility to acquire test tokens for the standard accounts.

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin_test` | `password123` |
| **Recruiter** | `recruiter_test` | `password123` |
| **Student** | `student_test` | `password123` |

### 🔄 User Synchronization
The backend uses a **Sync-on-Login** pattern. When a user authenticates via the `/api/v1/auth/me` or any endpoint using the `authenticate` middleware, their Keycloak identity is automatically synchronized with the local PostgreSQL database.

---

## 🛠️ Global Modules

### 👤 Users & Profiles
Managed in `src/modules/users`.

#### `GET /api/v1/users/me`
Retrieves the full profile of the authenticated user.
- **Header**: `Authorization: Bearer <token>`
- **Response (200)**:
```json
{
  "id": "6bb251ae-d84f-4f15-9aba-de0cef09a7a4",
  "keycloak_id": "2f0b5170-8c27-4b30-afc6-415dd6365f46",
  "email": "student@chebka.com",
  "username": "student_test",
  "global_role": "user",
  "subscription_tier": "free",
  "profiles": {
    "first_name": "Student",
    "last_name": "Test",
    "headline": "Final Year Student",
    "availability_status": "open_to_work"
  }
}
```

#### `GET /api/v1/users/profile`
Retrieves only the profile metadata.
- **Response (200)**:
```json
{
  "id": "ad2241e4-fe3d-4180-83ff-fa694fecbe36",
  "user_id": "6bb251ae-d84f-4f15-9aba-de0cef09a7a4",
  "first_name": "Student",
  "last_name": "Test"
}
```

---

### 🚀 Projects
Managed in `src/modules/projects`.

#### `GET /api/v1/projects`
Lists all public active projects.
- **Response (200)**: `Array<Project>`

#### `POST /api/v1/projects`
Creates a new project. **Requires Premium Tier.**
- **Error (403)** for Free Users:
```json
{
  "message": "This feature requires a premium subscription. Current tier: free",
  "required_tier": "premium"
}
```

---

### 💼 Jobs & Applications
Managed in `src/modules/jobs`.

#### `GET /api/v1/jobs`
List job offers with pagination and filters.
- **Response (200)**:
```json
{
  "items": [
    {
      "id": "47ebfef9-a2b4-486c-a375-2aef407d5941",
      "title": "Full Stack Engineer (Node/React)",
      "status": "published",
      "companies": {
        "name": "Chebka Digital Solutions"
      }
    }
  ],
  "total": 1
}
```

---

### 🔍 Semantic Search (AI Powered)
Managed in `src/modules/search`. Powered by `pgvector` and embeddings.

#### `GET /api/v1/search?q=<query>`
Performs a cross-platform semantic search (Users, Jobs, Projects).
- **Response (200)**:
```json
{
  "status": 200,
  "data": {
    "users": [],
    "jobs": [],
    "projects": []
  },
  "success": true
}
```

#### `GET /api/v1/search/talent?q=<query>`
Specialized search for finding candidates.
- **Response (200)**: `Array<User>`

---

## 🎓 Academic Module

#### `GET /api/v1/academic/universities`
Lists all partner universities and their faculties.
- **Response (200)**:
```json
[
  {
    "id": "2e82f2e3-b982-42ee-b720-5438133842b5",
    "name": "ESI SBA",
    "faculties": [
      { "name": "Département de Génie Logiciel" }
    ]
  }
]
```

---

## 📰 Feed & Interactions
Managed in `src/modules/feed` and `src/modules/interactions`.

#### `GET /api/v1/feed`
Retrieves the global chronological feed and latest activities.
- **Response (200)**:
```json
{
  "projects": [],
  "timestamp": "2026-04-04T16:51:45.579Z"
}
```

#### `POST /api/v1/interactions/projects/{projectId}/like`
Toggles a like on a targeted project. Handles 404 gracefully if project is not found.
- **Response (200) Success**: `{"message": "Liked"}`
- **Response (404) Error**: `{"message": "Project not found or invalid ID"}`

---

## 💬 Communications
Managed in `src/modules/chat` and `src/modules/notifications`.

#### `GET /api/v1/chat`
Lists all active chatrooms for the authenticated user.
- **Response (200)**: `Array<ChatRoom>`

#### `GET /api/v1/notifications`
Retrieves the user's notification history.
- **Response (200)**: `Array<Notification>`

---

## 📅 Events
Managed in `src/modules/events`.

#### `GET /api/v1/events`
Lists upcoming hackathons, seminars, and networking events.
- **Response (200)**:
```json
{
  "items": [],
  "total": 0,
  "skip": 0,
  "take": 10
}
```

---

## 🗂️ Documents & CV Generator
Managed in `src/modules/documents`.

#### `GET /api/v1/documents/me`
Fetches all documents (portfolios, exported resumes) uploaded by the user. Supported by custom local storage middleware.
- **Response (200)**: `Array<Document>`

#### `GET /api/v1/documents/generate-cv`
Generates a downloadable PDF CV based on the user's filled profile data.
- **Response (200)**: Binary PDF File stream

---

## 🎛️ Admin Dashboard & Moderation
Managed in `src/modules/admin`. **Requires Global Role: Admin**.

#### `GET /api/v1/admin/stats`
Fetches high-level metrics for the platform. Denies access (`403 Forbidden`) if standard student/recruiter attempts to fetch.
- **Response (200)**:
```json
{
  "overview": {
    "users": 3,
    "projects": 0,
    "jobs": 1,
    "events": 0,
    "companies": 1
  },
  "userDistribution": [
    { "role": "admin", "count": 1 }
  ]
}
```

#### `GET /api/v1/admin/reports`
Lists tickets representing reported user content for moderation. 
- **Response (200)**: `Array<Report>`

---

## 🚨 Error Handling

The API returns standardized JSON error responses.

### 🚫 401 Unauthorized
Returned when the token is missing or expired.
```json
{
  "code": 401,
  "message": "Token manquant ou format invalide"
}
```

### 🚷 403 Forbidden
Returned when the user doesn't have the required role or subscription tier.
```json
{
  "message": "This feature requires a premium subscription.",
  "required_tier": "premium"
}
```

### 💨 404 Not Found
Returned when a resource or route doesn't exist.
```json
{
  "code": 404,
  "message": "Ressource non trouvée"
}
```

### 💥 500 Internal Server Error
Returned on unexpected backend failures. In development, includes a stack trace.
```json
{
  "code": 500,
  "message": "Detailed error message",
  "stack": "..."
}
```
