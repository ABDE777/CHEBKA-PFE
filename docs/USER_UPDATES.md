# 👤 Travaux Parallèles et Mises à Jour (Background Development)

Ce document résume toutes les fonctionnalités, configurations et fondations qui ont été développées en parallèle (par toi en arrière-plan / via tes commits récents) :

---

## 🚀 Fonctionnalités Implémentées

### 1. Limiteur de Taux (Rate Limiting) & Monétisation
- Création d'un middleware intelligent de Rate Limiting basé sur **Redis** (`rateLimiter.js`).
- Intégration de la logique de paliers d'abonnement :
  - **Free Tier** : Limité à 5 actions générées par l'IA par jour.
  - **Premium Tier** : Limité à 1000 actions par jour.

### 2. Base de l'Intelligence Artificielle (RAG & pgvector)
- Mise en place des requêtes de base de données pour la recherche vectorielle et sémantique via l'extension `pgvector` (`semantic.queries.js`).
- Scripts préparés pour recomparer les similarités entre un CV (chunks) et une description de poste métier.
- Stubs préparés pour l'Assistant IA (`aiAssistant.service.js`).

### 3. Architecture des Dossiers & "Stubs"
- Génération complète de l'arborescence des futurs modules (Phases 5 à 7). 
- Création des fichiers vides ou pré-remplis (`repository, service, controller`) pour faire gagner un temps précieux lors du développement de ces fonctionnalités :
  - `jobs` (Offres d'emploi & candidatures)
  - `companies` (Entreprises et vérifications)
  - `events` (Événements et images)
  - `documents` (Générateur de CV et OCR)
  - `recommendations` (Builders vectoriels et Scorers)

### 4. Boilerplate Frontend (Vite + React)
- Initialisation complète de l'application frontend.
- Configuration de Vite, Tailwind / CSS de base (`index.css`), et ESLint.
- Création de la landing page ou structure de base (`App.jsx`).

### 5. Utilitaires Backend
- Connexion Redis (`redis.js`).
- Utilitaire de gestion des transactions de bout en bout (`transaction.js`).

---

## 📁 Fichiers Touchés ou Créés

### Configuration & Infrastructure
- `backend/docker-compose.yml` (Ajout des configs liées)
- `backend/package.json`
- `backend/src/config/redis.js`
- `db/init.sql` (Ajout de tables comme job_offers, events)
- `backend/src/utils/transaction.js`

### Middlewares
- `backend/src/middlewares/rateLimiter.js`

### Intelligence Artificielle & Requêtes SQL
- `backend/src/database/queries/recommendation.queries.js`
- `backend/src/database/queries/semantic.queries.js`
- `backend/src/modules/chat/aiAssistant.service.js`
- `backend/src/modules/documents/cvGenerator.service.js`
- `backend/src/modules/documents/document.ocr.js`

### Frontend (Boilerplate)
- `frontend/package.json` & `package-lock.json`
- `frontend/vite.config.js`
- `frontend/eslint.config.js`
- `frontend/index.html`
- `frontend/src/main.jsx`
- `frontend/src/App.jsx`
- `frontend/src/App.css`
- `frontend/src/index.css`
- `frontend/.gitignore` & `frontend/README.md`

### Stubs (Services & Repositories générés en masse)
- **Companies** : `companyMember.repository.js`, `verification.repository.js`, `verificationDocument.*`
- **Events** : `eventImage.repository.js`, `eventImage.service.js`
- **Jobs** : `application.repository.js`, `jobSkill.*`, `jobSoftSkill.*`
- **Projects** (Compléments) : `progress.repository.js`, `projectImage.*`, `projectMember.*`, `projectRole.*`, `taskAssignment.*`
- **Recommendations** : `recommendationFeedback.repository.js` (ainsi que les sous-dossiers engines/builders)
- **Users** (Compléments) : `certificate.*`, `education.*`, `experience.*`, `externalProject.*`, `language.*`

---

*Ce document certifie le travail de fond massif pour préparer le middleware, l'IA et les fonctionnalités futures de la plateforme.*
