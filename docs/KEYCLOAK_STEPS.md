# Keycloak & Backend Setup Guide 🔑

This guide explains how to configure the authentication and data layer for the Chebka-PFE platform.

## 1. Prerequisites

- **Docker & Docker Compose** installed.
- **Node.js 20+** installed.
- Access to the `docker-compose.yml` in the `backend/` directory.

---

## 2. Infrastructure Setup
Run the following command to start PostgreSQL (with pgvector), Redis, and Keycloak:
```bash
docker-compose up -d
```

---

## 3. Keycloak Configuration (Step-by-Step)

### A. Accessing the Console

1. Go to [http://localhost:8080](http://localhost:8080).
2. Log in with the admin credentials (default: `admin` / `admin`).

### B. Creating a Realm

1. Click the **Master** dropdown (top-left) and select **Create Realm**.
2. Name: `chebka-realm`.
3. Click **Create**.

### C. Creating Clients

You need two clients for the platform:

#### 1. Backend Client (`chebka-backend`)

- **Client ID**: `chebka-backend`.
- **Capability Config**:
  - **Client authentication**: ON (Confidential).
  - **Service accounts roles**: ON.
  - **Direct access grants**: ON.
- **Save**.
- **Credentials Tab**: Copy the **Client Secret** (use it in `.env`).

#### 2. Frontend Client (`chebka-frontend`)

- **Client ID**: `chebka-frontend`.
- **Capability Config**:
  - **Client authentication**: OFF (Public).
- **Login Settings**:
  - **Valid Redirect URIs**: `http://localhost:3000/*` (or your frontend port).
  - **Web Origins**: `*`.
- **Save**.

### D. Creating Roles

1. Go to **Realm Roles** -> **Create Role**.
2. Create: `admin`, `user`, `company_rep`, `recruiter`.

### E. Creating Users

1. Go to **Users** -> **Add user**.
2. Fill in the username and email.
3. **Credentials Tab**: Click **Set password** (Disable "Temporary" for test users).
4. **Role Mapping Tab**: Click **Assign role** and select the appropriate role (e.g., `user`).

---

## 4. Prisma 7 Initialization 💎

Prisma 7 introduces a major change: connection URLs are moved out of `schema.prisma`.

### Steps:
1. **Create `prisma.config.ts`** in the root:
```typescript
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: env('DATABASE_URL'),
  },
});
```

2. **Update `prisma/schema.prisma`**:

```prisma
datasource db {
  provider = "postgresql"
  // REMOVE the url property here
}
```

3. **Introspect the Database**:

```bash
npx prisma db pull
npx prisma generate
```

---

## 5. Database Synchronization

When a user is created in Keycloak, they MUST have a corresponding record in the PostgreSQL `users` table linked by their **Keycloak ID (sub)**.

**SQL Example**:

```sql
INSERT INTO users (keycloak_id, email, username, global_role) 
VALUES ('<sub_from_keycloak>', 'user@email.com', 'username', 'user');
```

You can find the `sub` in the Keycloak User details page or via the API.
