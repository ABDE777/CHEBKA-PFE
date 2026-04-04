# 📘 Chebka PFE — Backend Documentation

> **Plateforme de mise en relation étudiants / entreprises / recruteurs**  
> Stack : Node.js (Express 5) · Prisma 7 · PostgreSQL (pgvector) · Keycloak · Redis · Socket.io

---

## 📋 Table des Matières

- [Architecture Globale](#architecture-globale)
- [Infrastructure & Démarrage](#infrastructure--démarrage)
- [Authentification (Keycloak)](#authentification-keycloak)
- [Variables d'Environnement](#variables-denvironnement)
- [Modules Implémentés](#modules-implémentés)
- [API Reference (toutes les routes)](#api-reference)
- [WebSocket (Socket.io)](#websocket-socketio)
- [Base de données](#base-de-données)
- [Roadmap des Phases](#roadmap-des-phases)

---

## Architecture Globale

```
NEW-NODE/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # 139+ modèles Prisma
│   │   └── prisma.config.ts     # Config Prisma 7
│   ├── src/
│   │   ├── app.js               # Express app (routes + middlewares)
│   │   ├── server.js            # HTTP + Socket.io server
│   │   ├── database/
│   │   │   └── prisma.js        # Singleton Prisma Client
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js    # Validation JWT Keycloak (REST)
│   │   │   └── socket.middleware.js  # Validation JWT Keycloak (WebSocket)
│   │   └── modules/
│   │       ├── users/           # Profils & compétences
│   │       ├── academic/        # Universités, facultés, spécialités
│   │       ├── projects/        # Vitrine de projets étudiants
│   │       ├── interactions/    # Likes & commentaires
│   │       ├── feed/            # Fil d'actualité global
│   │       ├── chat/            # Messagerie temps réel
│   │       ├── notifications/   # Centre de notifications
│   │       ├── jobs/            # Offres d'emploi (Phase 5)
│   │       ├── companies/       # Entreprises (Phase 5)
│   │       ├── events/          # Événements (Phase 6)
│   │       ├── recommendations/ # IA Matching (Phase 5)
│   │       ├── documents/       # CV & documents (Phase 6)
│   │       ├── search/          # Recherche avancée (Phase 5)
│   │       └── admin/           # Administration (Phase 7)
│   ├── docker-compose.yml
│   └── package.json
├── db/
│   └── init.sql                 # Schéma SQL initial complet
└── docs/
    ├── README.md                # Ce fichier
    ├── PHASES.md                # Détail de toutes les phases
    └── KEYCLOAK_STEPS.md        # Guide configuration Keycloak
```

---

## Infrastructure & Démarrage

### Prérequis
- Docker Desktop
- Node.js 20+
- npm

### Lancer les conteneurs

```bash
cd backend
docker-compose up -d
```

**Conteneurs lancés :**
| Conteneur | Service | Port |
|---|---|---|
| `chebka_pgvector` | PostgreSQL + pgvector | `5444` |
| `chebka_keycloak` | Keycloak IAM | `8080` |
| `chebka_redis` | Redis Cache | `6379` |

### Lancer le backend

```bash
cd backend
npm install
npm run dev
```

Le serveur démarre sur **http://localhost:3000** (HTTP + WebSocket).

---

## Authentification (Keycloak)

Le backend utilise **Keycloak** comme fournisseur d'identité (IAM).

- **Realm** : `chebka-realm`
- **Client Backend** : `chebka-backend` (confidentiel, pour validation des tokens)
- **Client Frontend** : `chebka-frontend` (public, pour login Angular)
- **Rôles disponibles** : `admin`, `user`, `company_rep`, `recruiter`

### Flow d'authentification

```
Angular → Keycloak Login → JWT Access Token
↓
Backend: Authorization: Bearer <token>
↓
auth.middleware.js → jwks-rsa → Vérifie signature
↓
req.user = { sub, email, roles, ... }
↓
syncUserWithDb() → Crée/met à jour users table PostgreSQL
```

> Voir [KEYCLOAK_STEPS.md](./KEYCLOAK_STEPS.md) pour la configuration complète.

---

## Variables d'Environnement

Fichier : `backend/.env`

```env
# Database
DATABASE_URL="postgresql://chebka_user:chebka_password@localhost:5444/chebka_db?schema=public"

# Keycloak
KEYCLOAK_SERVER_URL="http://localhost:8080"
KEYCLOAK_REALM="chebka-realm"
KEYCLOAK_CLIENT_ID="chebka-backend"
KEYCLOAK_CLIENT_SECRET="chebka-secret-key-123"

# App
PORT=3000
FRONTEND_URL="http://localhost:4200"

# Redis
REDIS_URL="redis://localhost:6379"
```

---

## Modules Implémentés

### ✅ Phase 1 — Infrastructure & Auth
| Fichier | Description |
|---|---|
| `src/middlewares/auth.middleware.js` | Validation JWT Keycloak via JWKS |
| `src/middlewares/socket.middleware.js` | Auth JWT pour WebSocket |
| `src/modules/users/user.service.js` | `syncUserWithDb` — sync Keycloak ↔ PostgreSQL |
| `src/database/prisma.js` | Singleton Prisma avec PrismaPg adapter |

### ✅ Phase 2 — Profils & Données Académiques
| Fichier | Description |
|---|---|
| `src/modules/users/user.service.js` | `updateUserProfile`, `addUserSkill`, `removeUserSkill` |
| `src/modules/academic/academic.service.js` | Universités, facultés, spécialités |
| `src/modules/academic/academic.routes.js` | Routes publiques de référence |

### ✅ Phase 3 — Projets & Engagement Social
| Fichier | Description |
|---|---|
| `src/modules/projects/project.service.js` | CRUD projets avec images |
| `src/modules/interactions/interaction.service.js` | Likes & commentaires avec notifications auto |
| `src/modules/feed/feed.routes.js` | Fil d'actualité global |

### ✅ Phase 4 — Communications & Notifications
| Fichier | Description |
|---|---|
| `src/modules/chat/chat.repository.js` | Chatrooms & messages (BigInt sérialisé) |
| `src/modules/chat/chat.service.js` | Logique messagerie + broadcast |
| `src/modules/chat/socket.handlers.js` | Événements WebSocket |
| `src/modules/notifications/notification.service.js` | Push notifications temps réel |

---

## API Reference

### Base URL : `http://localhost:3000/api/v1`

#### 👤 Users
| Méthode | Route | Auth | Description |
|---|---|---|---|
| GET | `/users/me` | ✅ | Profil complet de l'utilisateur |
| PATCH | `/users/profile` | ✅ | Mettre à jour bio, liens, disponibilité |
| POST | `/users/skills` | ✅ | Ajouter une compétence |
| DELETE | `/users/skills/:skillId` | ✅ | Supprimer une compétence |

#### 🏛️ Académique
| Méthode | Route | Auth | Description |
|---|---|---|---|
| GET | `/academic/universities` | 🌐 | Liste des universités |
| GET | `/academic/universities/:id/faculties` | 🌐 | Facultés d'une université |
| GET | `/academic/faculties/:id/specialties` | 🌐 | Spécialités d'une faculté |

#### 🚀 Projets
| Méthode | Route | Auth | Description |
|---|---|---|---|
| GET | `/projects` | 🌐 | Liste des projets publics |
| GET | `/projects/:id` | 🌐 | Détail d'un projet |
| POST | `/projects` | ✅ | Créer un projet |

#### 💬 Interactions
| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | `/interactions/projects/:id/like` | ✅ | Liker/Unliker un projet |
| POST | `/interactions/projects/:id/comment` | ✅ | Commenter un projet |

#### 📰 Feed
| Méthode | Route | Auth | Description |
|---|---|---|---|
| GET | `/feed` | 🌐 | Fil d'actualité global (10 derniers projets) |

#### 💬 Chat
| Méthode | Route | Auth | Description |
|---|---|---|---|
| GET | `/chat` | ✅ | Liste des conversations |
| GET | `/chat/:chatroomId/messages` | ✅ | Historique de messages |
| POST | `/chat/direct` | ✅ | Démarrer un chat privé |

#### 🔔 Notifications
| Méthode | Route | Auth | Description |
|---|---|---|---|
| GET | `/notifications` | ✅ | Toutes les notifications |
| PATCH | `/notifications/:id/read` | ✅ | Marquer comme lue |
| PATCH | `/notifications/read-all` | ✅ | Tout marquer comme lu |

---

## WebSocket (Socket.io)

### Connexion

```js
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: { token: '<keycloak_access_token>' }
});
```

### Événements Client → Serveur

| Événement | Payload | Description |
|---|---|---|
| `room:join` | `{ chatroomId }` | Rejoindre un salon |
| `room:leave` | `{ chatroomId }` | Quitter un salon |
| `chat:send` | `{ chatroomId, content }` | Envoyer un message |

### Événements Serveur → Client

| Événement | Payload | Description |
|---|---|---|
| `room:joined` | `{ chatroomId }` | Confirmation d'entrée dans le salon |
| `chat:message` | `{ id, content, users, created_at }` | Nouveau message reçu |
| `notification:new` | `{ type, title, message }` | Nouvelle notification push |
| `chat:error` | `{ message }` | Erreur lors de l'envoi |

---

## Base de Données

### Tables Métier Principales

| Table | Description |
|---|---|
| `users` | Comptes (liés à Keycloak via `keycloak_id`) |
| `profiles` | Profil détaillé (bio, avatar, liens sociaux) |
| `skills` / `user_skills` | Compétences techniques |
| `soft_skills` / `user_soft_skills` | Compétences comportementales |
| `universities` / `faculties` / `specialties` | Référentiel académique |
| `projects` | Projets étudiants |
| `project_likes` / `project_comments` | Interactions sociales |
| `chatrooms` / `chat_messages` | Messagerie |
| `notifications` | Centre de notifications |
| `job_offers` / `job_applications` | Offres d'emploi |
| `companies` | Entreprises |
| `events` | Événements |

### Commandes Prisma

```bash
# Synchroniser le schéma avec la DB (sans migrations)
npx prisma db push

# Regénérer le client Prisma
npx prisma generate

# Ouvrir Prisma Studio (interface graphique)
npx prisma studio

# Inspecter la DB existante
npx prisma db pull
```

---

## Roadmap des Phases

> Voir [PHASES.md](./PHASES.md) pour le détail complet de chaque phase.

| Phase | Titre | Status |
|---|---|---|
| 1 | Infrastructure & Authentification | ✅ Terminé |
| 2 | Profils Utilisateurs & Données Académiques | ✅ Terminé |
| 3 | Vitrine Projets & Engagement Social | ✅ Terminé |
| 4 | Communications & Notifications | ✅ Terminé |
| 5 | Offres d'Emploi & Recommandations IA | 🔜 À venir |
| 6 | Événements & Documents | 🔜 À venir |
| 7 | Administration & Analytics | 🔜 À venir |
