# 🗺️ Chebka PFE — Roadmap Complète des Phases Backend

> Ce document décrit en détail chaque phase du développement backend de la plateforme Chebka.

---

## Légende

| Symbole | Signification |
|---|---|
| ✅ | Terminé et opérationnel |
| 🔜 | À implémenter |
| 🔧 | Modules & fichiers créés (stubs vides) |

| Phase 10 | Semantic Engine & RAG assistant | 2026-04-04 | [DONE] |
| Phase 11 | Final Code Consolidation (Filling Gaps) | 2026-04-04 | [DONE] |
| Phase 12 | Frontend Integration & Final Prep | - | [PLANNED] |

---

## ✅ Phase 1 — Infrastructure & Authentification

**Objectif** : Poser les fondations sécurisées du backend.

### Ce qui a été fait

| Composant | Détail |
|---|---|
| Docker Compose | Conteneurs : `chebka_pgvector` (port 5444), `chebka_keycloak` (8080), `chebka_redis` (6379) |
| Prisma 7 | Initialisation avec `prisma.config.ts`, introspection de 136+ modèles |
| Prisma Client | Singleton avec `PrismaPg` adapter pour Prisma 7 |
| Keycloak | Realm `chebka-realm`, clients `chebka-backend` + `chebka-frontend` |
| Rôles Keycloak | `admin`, `user`, `company_rep`, `recruiter` |
| JWT Middleware | `auth.middleware.js` — validation via `jwks-rsa` + `jsonwebtoken` |
| Sync Utilisateur | `syncUserWithDb()` — upsert Keycloak → PostgreSQL à la première connexion |
| Route `/me` | `GET /api/v1/users/me` — retourne le profil de l'utilisateur authentifié |
| Logging | `pino` + `pino-pretty` pour les logs structurés |

### Fichiers Clés
```
backend/src/
├── server.js
├── app.js
├── database/prisma.js
├── middlewares/auth.middleware.js
└── modules/users/
    ├── user.service.js       ← syncUserWithDb()
    ├── user.controller.js
    └── user.routes.js
```

---

## ✅ Phase 2 — Profils Utilisateurs & Données Académiques

**Objectif** : Permettre aux étudiants de construire leur profil complet et structurer le référentiel académique.

### Ce qui a été fait

#### Schéma Prisma (nouvelles tables)
- `universities` — Nom, ville, pays, logo
- `faculties` — Rattachée à une université
- `specialties` — Rattachée à une faculté

#### API Académique (publique)
```
GET /api/v1/academic/universities
GET /api/v1/academic/universities/:id/faculties
GET /api/v1/academic/faculties/:id/specialties
```

#### API Profil (authentifiée)
```
PATCH /api/v1/users/profile     ← bio, disponibilité, liens GitHub/LinkedIn
POST  /api/v1/users/skills      ← ajouter expertise + années d'expérience
DELETE /api/v1/users/skills/:id ← retirer une compétence
GET   /api/v1/users/me          ← inclut maintenant profil + skills
```

### Fichiers Clés
```
backend/src/modules/
├── academic/
│   ├── academic.service.js
│   ├── academic.controller.js
│   └── academic.routes.js
└── users/
    ├── user.service.js    ← updateUserProfile(), addUserSkill(), removeUserSkill()
    ├── user.controller.js ← updateProfile, addSkill, removeSkill
    └── user.routes.js
```

---

## ✅ Phase 3 — Vitrine de Projets & Engagement Social

**Objectif** : Permettre aux étudiants d'exposer leurs réalisations et créer une dynamique sociale.

### Ce qui a été fait

#### Schéma Prisma (nouvelles tables)
- `project_likes` — Un utilisateur peut liker un projet (unique par paire)
- `project_comments` — Commentaires textuels sur les projets

#### API Projets
```
GET  /api/v1/projects           ← liste publique avec search + pagination
GET  /api/v1/projects/:id       ← détail + commentaires + nb likes
POST /api/v1/projects           ← création (auth requise)
```

#### API Interactions
```
POST /api/v1/interactions/projects/:id/like    ← toggle like (like/unlike)
POST /api/v1/interactions/projects/:id/comment ← ajouter un commentaire
```

#### Feed Global
```
GET /api/v1/feed   ← 10 derniers projets publics pour la page d'accueil
```

### Fichiers Clés
```
backend/src/modules/
├── projects/
│   ├── project.service.js     ← createProject, getAllProjects, getProjectById
│   ├── project.controller.js
│   └── project.routes.js
├── interactions/
│   ├── interaction.service.js ← toggleLike, addComment + notifications auto
│   ├── interaction.controller.js
│   └── interaction.routes.js
└── feed/
    └── feed.routes.js
```

---

## ✅ Phase 4 — Communications & Notifications

**Objectif** : Rendre la plateforme vivante avec la messagerie instantanée et les alertes en temps réel.

### Ce qui a été fait

#### Infrastructure Real-time
- **Socket.io** intégré dans `server.js` sur le même port HTTP (3000)
- `socket.middleware.js` — valide le JWT Keycloak à la poignée de main WebSocket
- Chaque utilisateur connecté rejoint automatiquement sa room `user:{id}`

#### Messagerie (Chat)
```
REST:
GET  /api/v1/chat                        ← conversations de l'utilisateur
GET  /api/v1/chat/:chatroomId/messages   ← historique paginé
POST /api/v1/chat/direct                 ← démarrer une conversation privée

WebSocket (événements):
→ room:join   { chatroomId }   ← rejoindre un salon
→ room:leave  { chatroomId }   ← quitter un salon
→ chat:send   { chatroomId, content }  ← envoyer un message
← chat:message { id, content, users }  ← message reçu
← room:joined  { chatroomId }         ← confirmation
← chat:error   { message }            ← erreur
```

#### Notifications
```
REST:
GET   /api/v1/notifications          ← toutes les notifications
PATCH /api/v1/notifications/:id/read ← marquer comme lue
PATCH /api/v1/notifications/read-all ← tout marquer comme lu

WebSocket (automatique):
← notification:new { type, title, message } ← push en temps réel
```

#### Automatisations
| Événement | Déclencheur | Destinataire |
|---|---|---|
| `project_liked` | Quelqu'un like un projet | Propriétaire du projet |
| `project_commented` | Quelqu'un commente | Propriétaire du projet |
| `new_message` | Nouveau message reçu | Membres du chatroom |

#### Note technique — BigInt
Les IDs des `chat_messages` sont de type `BigInt` en PostgreSQL. Ils sont sérialisés en `String` avant d'être envoyés au client pour éviter les erreurs JSON.

### Fichiers Clés
```
backend/src/
├── server.js                          ← HTTP + Socket.io
├── middlewares/socket.middleware.js   ← Auth JWT WebSocket
└── modules/
    ├── chat/
    │   ├── chat.repository.js         ← Prisma CRUD + BigInt serialization
    │   ├── chat.service.js            ← Logique métier + broadcast
    │   ├── chat.controller.js         ← Handlers REST
    │   ├── chat.routes.js             ← Routes Express
    │   └── socket.handlers.js         ← Événements WebSocket
    └── notifications/
        ├── notification.repository.js ← Prisma CRUD
        ├── notification.service.js    ← Push real-time + setIo()
        ├── notification.controller.js ← Handlers REST
        └── notification.routes.js     ← Routes Express
```

---

## ✅ Phase 5 — Offres d'Emploi, Candidatures & Recommandations IA

**Objectif** : Connecter les étudiants aux opportunités professionnelles via un système de matching intelligent.

### Ce qui a été fait

#### API Offres d'Emploi (`/api/v1/jobs`)
- **Listing & Recherche** : `GET /` avec filtres de type d'offre et statut.
- **Détail** : `GET /:id` avec les compétences requises.
- **Gestion** : `POST /` (création) et `PATCH /:id/close` (clôture).
- **Candidatures** : `POST /:id/apply` pour postuler, avec notifications temps-réel au recruteur.
- **Suivi** : `GET /applications/me` et `GET /:id/applicants`.

#### API Recommandations (`/api/v1/recommendations`)
- **Matching Jobs** : `GET /jobs` — calcule un score de matching % basé sur les `user_skills`.
- **Candidats** : `GET /jobs/:id/candidates` — propose les meilleurs profils pour une offre.

### Fichiers Clés
```
backend/src/modules/
├── jobs/
│   ├── job.repository.js
│   ├── job.service.js
│   ├── application.service.js
│   └── job.routes.js
└── recommendations/
    ├── recommendation.service.js   ← Algorithme de matching (fallback SQL/Embeddings)
    └── recommendation.routes.js
```

---

## ✅ Phase 6 — Événements & Documents (Upload & OCR)

**Objectif** : Enrichir la plateforme avec la gestion d'événements et les outils de présentation.

### Ce qui a été fait

#### Événements (`/api/v1/events`)
- **Listing** : `GET /` pour les hackathons, salons et conférences.
- **Inscription** : `POST /:id/register` avec gestion des places limitées (capacité).
- **Notifications** : Alertes temps-réel aux organisateurs lors des inscriptions.

#### Documents (`/api/v1/documents`)
- **Upload Physique** : Intégration de `multer` pour sauvegarder les CV/PDF dans `uploads/documents/`.
- **Métadonnées** : Stockage du chemin, type MIME et taille en base de données.
- **Infrastructure IA (Stubs)** : Préparation des services `document.ocr.js` et `cvGenerator.service.js`.

### Fichiers Clés
```
backend/src/modules/
├── events/
│   ├── event.repository.js
│   ├── event.service.js
│   ├── registration.service.js
│   └── events.routes.js
└── documents/
    ├── document.repository.js
    ├── document.service.js   ← Configuration Multer
    └── documents.routes.js
```

---

## 🔝 Phase 6.5 — Documentation Interactive (Swagger)

**Objectif** : Faciliter le développement Frontend en exposant l'API via OpenAPI.

### Ce qui a été fait
- **Interface UI** : Accessible sur `/api-docs`.
- **Annotations JSDoc** : Toutes les routes majeures sont documentées (Users, Academic, Projects, Jobs, Events, Documents).
- **Sécurité** : Support de `BearerAuth` pour tester avec les tokens Keycloak.

---

## ✅ Phase 7 — Administration & Analytics

**Objectif** : Donner aux administrateurs les outils pour gérer la plateforme.

### Ce qui a été fait

#### Dashboard Admin (`/api/v1/admin/stats`)
- **Statistiques Globales** : Résumé en temps réel (utilisateurs, projets, offres, entreprises, événements).
- **Répartition des rôles** : Vue d'ensemble de la démographie utilisateur.

#### Modération & Signalements (`/api/v1/reports` & `/api/v1/admin/reports`)
- **Reporting** : Les utilisateurs peuvent signaler du contenu inapproprié.
- **Workflow Admin** : Liste des signalements et actions de modération (Résolu, Rejeté).

#### Validation des Entreprises (`/api/v1/admin/verifications`)
- Gestion des demandes de vérification (`company_verification_requests`).
- Approbation/Rejet avec notes de révision.

#### Logs & Audit
- **Activity Logs** : Journalisation persistante des actions administratives critiques.

### Fichiers Clés
```
backend/src/modules/admin/
├── admin.repository.js
├── admin.service.js   ← Logique des stats et verifications
├── admin.controller.js
├── admin.routes.js
├── report.repository.js
├── report.service.js
├── report.controller.js
└── report.routes.js
```

---

## 🔜 Phase 8 — Intelligence Artificielle Avancée (OCR & CV Builder)

**Objectif** : Transformer les documents bruts en données structurées exploitables.

### À implémenter
- **OCR (Optical Character Recognition)** : Extraction automatique des compétences depuis les CV PDF (via LangChain / OpenAI / Tesseract).
- **CV Builder** : Génération de CV au format PDF à partir du profil utilisateur.
- **Matching Vectoriel** : Migration du fallback SQL vers une recherche sémantique pure avec `pgvector`.

---

## ✅ Phase 9 — Polissage, Sécurité & Déploiement

**Objectif** : Mise en production et finitions techniques.

### Ce qui a été fait

#### Sécurité Globale
- **Rate Limiting** : Protection contre les attaques par force brute (100 req / 15 min).
- **Helmet & CORS** : En-têtes de sécurité renforcés et politique d'origine restreinte.

#### Robustesse & Monitoring
- **Global Error Handler** : Interception centralisée de toutes les exceptions pour des réponses JSON propres.
- **Health Check** (`GET /health`) : Endpoint de surveillance de l'état du serveur et de la base de données.

#### Déploiement (Docker)
- **Dockerfile Multi-stage** : Image de production optimisée et légère.
- **.dockerignore** : Exclusion des fichiers inutiles du build.

### Fichiers Clés
```
backend/
├── Dockerfile
├── .dockerignore
└── src/
    └── middlewares/
        └── error.middleware.js
```


## 📊 Résumé Technique par Phase

| Phase | Nouvelles Tables DB | Nouveaux Modules | Routes Ajoutées |
|---|---|---|---|
| 1 | — | `users`, `auth` | 1 (`/me`) |
| 2 | `universities`, `faculties`, `specialties` | `academic` | 7 |
| 3 | `project_likes`, `project_comments` | `projects`, `interactions`, `feed` | 7 |
| 4 | — | `chat`, `notifications` | 8 + WebSocket |
| 5 | — | `jobs`, `recommendations`, `search` | ~12 |
| 6 | — | `events`, `documents` | ~8 |
| 7 | — | `admin` | ~10 |

---

*Dernière mise à jour : Phase 4 terminée — Prochaine : Phase 5 (Offres d'Emploi & IA)*
