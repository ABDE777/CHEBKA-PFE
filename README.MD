# PFE Platform — Collaborative Academic, Career, and Semantic Matching Platform

## 1. Project Overview

This project is a full-stack platform designed to connect students, graduates, recruiters, companies, and project collaborators in one unified environment.

The platform combines user profile management, academic and professional portfolio building, project collaboration and task management, job publishing and applications, events management, communication, hybrid recommendation, document parsing, and semantic search.

The real value of the platform is that it merges career development, collaborative project work, company interaction, intelligent matching, document understanding, and semantic search into one coherent system.

## 2. The Problem

Most platforms solve only one isolated problem. LinkedIn focuses mainly on networking and jobs. GitHub focuses mainly on code collaboration. Trello and Jira focus mainly on task tracking. Job boards focus mainly on recruitment. Event platforms focus mainly on registration. Student project tools usually ignore employability and recommendation.

That fragmentation creates serious issues.

For students and young professionals, skills, projects, certificates, education, and experience are scattered. Their profiles are often not translated into real opportunities. Uploaded documents such as CVs are treated as passive files, not searchable assets.

For recruiters and companies, discovery remains shallow, keyword-based, and fragile when different terminology is used for similar skills.

For collaborative ecosystems, projects, events, and professional identity are usually disconnected.

## 3. Proposed Solution

The platform creates one ecosystem where users can build a rich profile, create or join projects, apply to jobs, register for events, upload documents, and benefit from hybrid recommendation and semantic search.

The intelligence layer is hybrid. It combines structured relational data, weighted business-rule scoring, and semantic similarity from vectorized text and documents.

## 4. Target Users

### 4.1 Student / Candidate
A student or young professional can create a profile, showcase projects, upload a CV, receive recommendations, and apply to opportunities.

### 4.2 Recruiter / Company Representative
A recruiter can manage a company profile, publish jobs, define required skills, review applications, and discover candidates using structured and semantic signals.

### 4.3 Project Owner / Collaborator
A project owner can create a project, define required roles and skills, invite collaborators, manage tasks, and communicate with the team.

### 4.4 Administrator
An admin can supervise verification workflows, moderate sensitive operations, and monitor platform integrity.

### 4.5 The Entrepreneur (Premium Subscription)
A paradigm shift from basic academic projects: users can upgrade their `subscription_tier` from `free` to `premium`. This unlocks the unique capability to create and own Collaborative Projects (becoming a Project Owner) and unlocks extended limits on the AI RAG Assistant, simulating a real SaaS business model and ecosystem hierarchy.

## 5. Core Functional Modules

### 5.1 Authentication and Identity Management
Authentication is handled by Keycloak. That means login, signup, forgot password, and email verification are handled by Keycloak. The backend validates tokens, synchronizes users into the local database through `keycloak_id`, and applies business authorization.

### 5.2 User Profile and Portfolio
Each user can manage profile information, education, work or internship experience, skills, soft skills, languages, certificates, and external projects.

### 5.3 Companies and Verification
The company domain supports company creation, company members and roles, company verification requests, and verification document submission.

### 5.4 Projects and Collaboration
Projects are active collaborative spaces, not static cards. A project can include an owner, optional company link, images, roles, members, required skills, required soft skills, progress items, task functions, and task assignments.

### 5.5 Chat and Communication
The communication layer supports chatrooms, members, messages, replies, pinned messages, and soft deletion.

### 5.6 Jobs and Applications
Recruiters and companies can publish job offers, specify required skills and soft skills, define work mode and experience level, and receive applications. Candidates can browse and apply.

### 5.7 Events
The event module supports event creation, publishing, images, registration, and company-linked or independent events.

### 5.8 Documents, AI RAG, and Semantic Search
Documents are not treated as dead uploads. The platform supports upload, text extraction, chunking, embedding generation, vector storage, semantic search, and semantic similarity inside recommendation.

**AI Chat Assistant (RAG):** Featuring a deeply localized Retrieval-Augmented Generation chatbot. Users can interact with an AI that specifically references their *own* vectorized CVs and portfolio data for highly personalized career advice or mock interviews. Chats are persistent, and users can upload context-specific CVs directly into the AI conversation.

**Interactive CV Builder:** Users can generate CVs through a modern Drag & Drop interface, dynamically pulling their verified structured data from the platform and dropping it onto a template layout, generating a precise PDF via the backend.

### 5.9 Recommendations
The recommendation system supports user-project matching, user-job matching, user-user suggestions, and document-based semantic enrichment.

### 5.10 Real-Time Architecture & Security
- **Notifications:** A persistent WebSocket-ready notification system driven by a native `notifications` database table.
- **Intelligent Caching:** Heavy AI tasks and recommendations are backed by Redis. A tiered rate-limiter protects expensive AI endpoints, enforcing business-rule limits based on the user's `subscription_tier`.

## 6. Final Technology Stack

### Frontend
* React
* Redux Toolkit
* RTK Query
* React Router
* Keycloak JS
* Tailwind CSS

### Backend
* Node.js
* Express.js
* Prisma
* Zod
* jose
* Multer
* node-cron
* Socket.IO
* **Redis** (Caching & RAG Rate Limiting)

### Database
* PostgreSQL
* pgvector

### Auth
* Keycloak

### Documents / Semantic Layer
* pdf-parse
* mammoth
* Tesseract OCR
* LangChain / OpenAI API (Embeddings & RAG Chatting)

### Tooling
* **Docker Compose (Full Stack Orchestration)**
* Swagger / OpenAPI
* Jest
* Supertest
* Pino
* ESLint
* Prettier

## 7. Why This Stack Was Chosen

React with Redux is appropriate because the frontend contains many interconnected domains. Express is flexible for file pipelines and AI integrations. PostgreSQL is the correct core because the platform is highly relational. **pgvector** adds semantic retrieval without forcing a separate vector database. **Redis** protects the AI endpoints and caches matrix calculations. **Keycloak** prevents weak custom-auth implementations.

## 8. Database Philosophy

The database is organized by business domains, not random tables. It utilizes pure PostgreSQL triggers and strict foreign keys natively. It supports distinct separation between `global_role` (admin vs user) and `subscription_tier` (free vs premium). 

## 9. Recommendation & RAG Design

The recommendation engine is hybrid. It combines hard skill overlap, soft skill overlap, experience relevance, profile completeness, freshness, and semantic vector similarity.
The RAG Engine utilizes Cosine Distance (`<=>`) internally in PostgreSQL to retrieve chunks exclusively belonging to the querying user (`owner_user_id`), guaranteeing zero data leakage between distinct AI sessions.

## 10. Suggested Repository Structure

```text
frontend/
backend/
  src/
    modules/     (Feature-first architecture: /users, /chat, /documents, /recommendations, /notifications)
    middlewares/ (Tiered Rate Limiters, RBAC Validation)
    config/      (Redis, Keycloak, Multer)
  docker-compose.yml
db/
  init.sql
keycloak/
README.md
```

## 11. Setup Steps

1. Clone the repository.
2. Run `docker-compose up -d` in the `backend/` folder. (This completely spins up PostgreSQL + pgvector, executes `init.sql` automatically, starts Redis, and starts Keycloak).
3. Configure environment variables in `.env`.
4. Run Prisma schema generation.
5. Start Node backend.
6. Start React frontend.
