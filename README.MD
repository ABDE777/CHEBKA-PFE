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

## 5. Core Functional Modules

### 5.1 Authentication and Identity Management

Authentication is handled by Keycloak.

That means login, signup, forgot password, and email verification are handled by Keycloak. The backend validates tokens, synchronizes users into the local database through `keycloak_id`, and applies business authorization.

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

### 5.8 Documents and Semantic Search

Documents are not treated as dead uploads. The platform supports upload, text extraction, chunking, embedding generation, vector storage, semantic search, and semantic similarity inside recommendation.

Supported tools include `pdf-parse` for PDFs, `mammoth` for DOCX, and `Tesseract OCR` only when needed for scanned image documents.

### 5.9 Recommendations

The recommendation system supports user-project matching, user-job matching, user-user suggestions, and document-based semantic enrichment.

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
* Socket.IO if needed

### Database

* PostgreSQL
* pgvector

### Auth

* Keycloak

### Documents / Semantic Layer

* pdf-parse
* mammoth
* Tesseract OCR only when needed
* embeddings service
* pgvector storage in PostgreSQL

### Tooling

* Docker Compose
* Swagger / OpenAPI
* Jest
* Supertest
* Pino
* ESLint
* Prettier

## 7. Why This Stack Was Chosen

React with Redux Toolkit and RTK Query is appropriate because the frontend contains many interconnected business domains. Express is flexible enough for Keycloak integration, file upload pipelines, recommendation services, and modular structure. PostgreSQL is the correct core because the platform is highly relational. pgvector is the right extension because it adds semantic retrieval without forcing a separate vector database too early. Prisma reduces relational boilerplate. Keycloak prevents the project from becoming a weak custom-auth implementation.

## 8. High-Level Architecture

The system has three major layers.

The frontend handles interface rendering, routing, state management, protected routes, and token-aware API communication.

The backend handles route processing, token validation, local user synchronization, business logic, recommendation orchestration, document parsing, and vectorization.

The database stores relational data, documents, parsed text chunks, embeddings, and recommendation cache tables.

## 9. Authentication Flow

The user reaches the frontend, clicks login or signup, is redirected to Keycloak, authenticates there, and returns with valid tokens. The frontend sends the token to the backend. The backend validates it, finds or creates the local user through `keycloak_id`, and continues business operations through the local user record.

## 10. Database Philosophy

The database is organized by business domains, not random tables.

The main domains are users and profiles, skills and soft skills, education and experience, companies and verification, projects and collaboration, chat, jobs and applications, events and registrations, documents and embeddings, and recommendations.

A major correction compared to the old design is that the final schema does not rely on local password storage as the main auth system. It uses local business identity linked to Keycloak instead.

## 11. Recommendation System Design

The recommendation engine is hybrid. It combines hard skill overlap, soft skill overlap, experience relevance, profile completeness, freshness, and semantic vector similarity.

An example scoring formula is:

```text
final_score =
  0.35 * skill_match +
  0.15 * soft_skill_match +
  0.20 * experience_match +
  0.10 * profile_completeness +
  0.10 * recency_score +
  0.10 * semantic_vector_similarity
```

That is stronger than both pure keyword matching and pure vector-only matching.

## 12. Document Processing Pipeline

A user uploads a file. The backend stores metadata and the file. The text is extracted depending on the type. Large text is chunked. Each chunk is sent to an embeddings service. The vectors are stored through pgvector. The platform can then search similar chunks, compare CVs to jobs semantically, compare profiles to projects semantically, and enrich recommendation scores.

## 13. Backend Structure

The backend follows a feature-first modular structure.

Main backend modules include auth, users, companies, projects, chat, jobs, events, documents, recommendations, search, and admin.

Each module typically contains a controller, service, repository, validation layer, and domain-specific helpers.

## 14. Frontend Structure

The frontend is also feature-based. Each major domain can contain pages, components, hooks, slice logic, RTK Query integrations, and selectors.

## 15. Example User Journeys

A candidate signs up through Keycloak, completes the profile, adds education and skills, uploads a CV, gets project and job recommendations, and applies.

A recruiter logs in, creates or joins a company, submits verification data, publishes job offers, and receives candidate matches and applications.

A project owner creates a project, defines roles and required skills, adds members, creates progress items and tasks, and uses chat for coordination.

## 16. Non-Functional Goals

The platform aims for modularity, maintainability, extensibility, coherent security design, explainable matching, and realistic architecture for a serious PFE.

## 17. Key Design Decisions

Keycloak instead of custom password auth is the correct decision. PostgreSQL plus pgvector instead of a separate vector database is also the correct decision for this scope. Hybrid recommendation is stronger than fake AI hype. Documents as active knowledge instead of passive attachments is one of the strongest ideas in the project. Feature-first backend architecture is mandatory because the platform is too large for a flat structure.

## 18. Main Technical Risks

The biggest risk is mixing Keycloak auth with local password logic. That would create duplication and inconsistency.

Another risk is overengineering the AI part. Too many AI components too early would weaken the project instead of improving it.

OCR should not be used by default for every file. Pure semantic matching without business rules would also produce weak results.

## 19. Why This PFE Is Technically Credible

This project is technically credible because it has a clear domain model, a coherent database structure, a justified identity strategy, a realistic backend architecture, a strong document-processing layer, a defendable hybrid recommendation model, and a stack that actually matches the problem.

It is not just CRUD. It is not fake AI. It is a structured platform with a serious technical design.

## 20. Suggested Repository Structure

```text
frontend/
backend/
keycloak/
docker-compose.yml
README.md
```

The frontend contains feature modules, RTK Query services, auth handling, routing, and UI components. The backend contains the Express API, modular features, Prisma, middlewares, recommendation logic, and the documents pipeline. The keycloak folder contains realm export and client configuration.

## 21. Setup Overview

### Prerequisites

* Node.js
* PostgreSQL
* Docker / Docker Compose
* Keycloak
* npm or pnpm

### Setup Steps

1. Clone the repository.
2. Configure environment variables.
3. Start PostgreSQL and Keycloak.
4. Enable `pgvector`.
5. Run Prisma migrations.
6. Install backend dependencies.
7. Install frontend dependencies.
8. Start backend.
9. Start frontend.
10. Test authentication and document flow.

## 22. Final Positioning

This platform is best described as a collaborative career and project ecosystem enhanced by structured recommendation and semantic document intelligence.
