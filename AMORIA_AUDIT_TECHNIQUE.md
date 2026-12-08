# AMORIA — Audit technique complet

> Généré le 05/11/2026. Document de reprise pour un ingénieur reprenant le développement.
> Règle respectée pendant l'audit : aucune modification de fichier, aucune installation, aucune migration, aucune écriture en base.

## Légende de statut

- **Fait vérifié** : constaté directement dans le code, la configuration ou la base de données locale.
- **Hypothèse** : déduit du code ou de la documentation, non confirmé par exécution.
- **Non vérifiable** : ne peut pas être confirmé depuis cet environnement (production, envoi réel d'e-mail, validation fonctionnelle utilisateur).

---

## 1. Résumé exécutif

Amoria est une plateforme de rencontres en ligne (majeurs, marché initial RDC) dont la conception est avancée et dont le développement est déjà bien amorcé, contrairement à ce qu'indique le `README.md` (qui affirme que le développement n'a pas commencé).

**Faits vérifiés :**

- Stack réelle : React 19.3 + Vite 8.3 (frontend), PHP 8.2.12 (backend), MySQL via PDO (base `amoria_db`).
- Frontend : 16 pages React, 3 services frontend, 1 layout authentifié, navigation par `react-router-dom` v7.
- Backend : 5 contrôleurs, 3 services, 1 classe de sécurité (CSRF), routeur maison, 2 fichiers de routes.
- Base de données locale : 37 tables, données de test présentes (8 utilisateurs, 8 profils, 12 intérêts, 1 blocage, 1 match, 4 notifications, 49 sessions, 3 vues de découverte, 8 tokens de vérification e-mail, 2 tokens de réinitialisation).
- Aucun test automatisé (pas de PHPUnit, Vitest, Jest). Aucun fichier de test applicatif.
- Lint frontend : **2 erreurs** et **1 avertissement** (`npm run lint`).
- Syntaxe PHP : tous les fichiers passent `php -l` (aucune erreur).
- Le dossier `database/migrations` est **vide** : le schéma n'existe que dans la base locale.
- Le dossier `backend/src/Models` et `backend/src/Middleware` sont **vides** : l'architecture annoncée n'est pas matérialisée.

**Hypothèses :**

- Le schéma MySQL a été créé manuellement (script SQL non présent dans le dépôt). L'état de la base de production n'a pas été vérifié.
- Les fonctionnalités authentification/profil/découverte/interactions ont probablement été testées manuellement pendant le développement (les documents projet l'affirment), mais aucune preuve technique n'est disponible dans le dépôt.

**Non vérifiable :**

- Envoi réel d'e-mails (SMTP Gmail) : dépend du réseau et des identifiants ; le code appelle PHPMailer avec `SMTPDebug = 2`.
- Validation fonctionnelle côté utilisateur final.

---

## 2. Architecture générale

**Fait vérifié** — architecture en trois couches :

```
Navigateur (React 19 + Vite)
   |  HTTP/JSON, cookies de session, X-CSRF-Token
   v
API REST PHP 8.2 (backend/public/index.php)
   |  PDO (requêtes préparées)
   v
MySQL (amoria_db)
```

- Le frontend ne parle jamais directement à la base. Toute la logique métier passe par le backend (**fait vérifié** dans le code).
- En développement, Vite proxifie `/api` vers `http://localhost:8000` (`frontend/vite.config.js`).
- Point d'entrée backend : `backend/public/index.php` charge l'autoloader Composer, les variables d'environnement (Dotenv), la session, le routeur, puis les deux fichiers de routes.
- Routeur maison (`backend/src/Routes/Router.php`) : correspondance exacte méthode+chemin, protection CSRF automatique pour POST/PUT/PATCH/DELETE, réponses 404/405 en JSON.
- Authentification : sessions PHP (cookie `AMORIA_SESSION`) + table `user_sessions` (hash SHA-256 du `session_id`, expiration idle 30 min / absolue 12 h, vérification en base à chaque requête).
- Jeton CSRF stocké en session (`_csrf_token`), transmis par l'en-tête `X-CSRF-Token`.
- Services backend : `DiscoveryService`, `InteractionService`, `EmailService`.
- Sécurité : classe `Csrf` uniquement. Aucun middleware réutilisable (dossier vide).

**Hypothèse :** le déploiement prévu utilise Apache/Nginx servant `backend/public` comme document root et Vite build statique pour le frontend. Non documenté dans le dépôt.
---

## 3. Structure des dossiers

**Fait vérifié** — arborescence principale :

```
Amoria/
├── backend/
│   ├── .env
│   ├── .gitignore            # .env, /vendor/
│   ├── composer.json / lock
│   ├── config/database.php   # PDO, identifiants codés en dur (root / vide)
│   ├── config/session.php
│   ├── public/index.php
│   ├── src/Controllers/      # Auth, Dashboard, Discovery, Interaction, Profile
│   ├── src/Middleware/       # VIDE
│   ├── src/Models/           # VIDE
│   ├── src/Routes/           # Router, api, auth
│   ├── src/Security/Csrf.php
│   ├── src/Services/         # Discovery, Interaction, Email
│   ├── storage/              # VIDE
│   ├── test-database.php
│   ├── test_email.php
│   ├── cookies.txt           # cookie de session capturé (suivi par git)
│   └── vendor/               # ignoré
├── database/migrations/      # VIDE
├── docs/PROJECT_STATUS.md, ROADMAP.md
├── frontend/
│   ├── package.json          # React 19, Vite 8, react-router-dom 7, lucide-react
│   ├── vite.config.js        # proxy /api -> localhost:8000
│   ├── src/App.jsx
│   ├── src/components/layout/  # Navbar, Hero, Concept, Security, Premium, Footer
│   ├── src/components/profile/ # ProfileForm, InterestsSelector, PreferencesForm
│   ├── src/components/common/ # VIDE
│   ├── src/context/          # VIDE
│   ├── src/hooks/useScrollReveal.js
│   ├── src/layouts/DashboardLayout.jsx
│   ├── src/pages/            # 16 pages
│   ├── src/services/         # profileService, discoveryService
│   ├── src/styles/           # VIDE
│   └── src/utils/            # VIDE
├── img/
├── README.md
└── amoria_*.png
```

**Fait vérifié** — dossiers vides : `backend/src/Models`, `backend/src/Middleware`, `backend/storage`, `frontend/src/context`, `frontend/src/components/common`, `frontend/src/styles`, `frontend/src/utils`, `database/migrations`.

---

## 4. État du frontend

### 4.1 Architecture React

**Fait vérifié :**

- Application SPA React 19 montée via `createRoot` dans `frontend/src/main.jsx`.
- Routage déclaratif dans `frontend/src/App.jsx` avec `BrowserRouter`.
- Aucun gestionnaire d'état global (pas de Context, Redux, Zustand) : état local par page (`useState`).
- Aucun composant de route protégée : les pages authentifiées (`/dashboard`, `/profile`, `/discover`) sont accessibles sans garde ; la protection se fait côté API (401) puis redirection manuelle.
- Deux modules de service frontend (`profileService.js`, `discoveryService.js`) dupliquent la logique CSRF/API avec des implémentations légèrement différentes.
- Les pages Login et Register appellent l'API directement sans passer par un service.

### 4.2 Pages et composants

**Fait vérifié — pages (`frontend/src/pages/`) :**

| Page | Rôle |
|---|---|
| Home (via App.jsx) | Accueil public |
| Login.jsx | Connexion |
| Register.jsx | Inscription en 4 étapes |
| VerifyEmail.jsx | Vérification d'e-mail par token |
| ForgotPassword.jsx | Demande de réinitialisation |
| ResetPassword.jsx | Réinitialisation effective |
| Dashboard.jsx | Tableau de bord membre |
| Discover.jsx | Découverte de profils (pagination curseur) |
| Profile.jsx | Gestion du profil et préférences |
| ComingSoon.jsx | Placeholder (likes, messages) |
| NotFound.jsx | 404 |

**Fait vérifié — composants profil :** `ProfileForm`, `InterestsSelector` (12 intérêts codés en dur avec IDs 1-12), `PreferencesForm`.
**Fait vérifié — layout marketing :** `Navbar`, `Hero`, `Concept`, `Security`, `Premium`, `Footer`.

### 4.3 Navigation

**Fait vérifié :**

- Routes publiques : `/`, `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`.
- Routes authentifiées (sans garde) : `/profile`, `/dashboard`, `/discover`.
- Routes placeholder : `/likes`, `/messages` → `ComingSoon`.
- Catch-all → `NotFound`.
- `DashboardLayout` fournit la navigation latérale avec déconnexion.

**Hypothèse :** l'absence de garde de route côté frontend n'est pas un problème de sécurité car le backend refuse les requêtes non authentifiées, mais l'expérience utilisateur est dégradée.

### 4.4 Appels API

**Fait vérifié :**

- Authentification : `/api/csrf-token`, `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`, `/api/auth/verify-email`, `/api/auth/forgot-password`, `/api/auth/reset-password`.
- Profil : `/api/profile` (GET/PUT), `/api/profile/preferences` (PUT).
- Découverte : `/api/discover` (GET), `/api/discover/view` (POST).
- Tableau de bord : `/api/dashboard` (GET).
- Le jeton CSRF est récupéré via GET `/api/csrf-token` et stocké dans `sessionStorage`.
- Les cookies sont envoyés avec `credentials: 'include'`.

**Fait vérifié — endpoints backend non consommés par le frontend :** interactions (`/api/interactions/*`), blocages (`/api/blocks`), santé (`/health`). La page Découverte n'appelle aucun endpoint de Like/Pass.

### 4.5 Gestion des états

**Fait vérifié :** état local par page, chargement/erreur/succès via `useState`. Pas de cache partagé ni de store. `Discover.jsx` gère la pagination par curseur et déduplique les profils.

### 4.6 Authentification côté frontend

**Fait vérifié :**

- Le jeton CSRF est conservé dans `sessionStorage` (pas httpOnly). Le cookie de session est httpOnly côté PHP.
- Après login, le nouveau jeton CSRF renvoyé par le backend est stocké.
- En cas de 401, `sessionStorage` est nettoyé (dans `profileService`).
- Pas de stockage du profil utilisateur côté frontend (récupéré à chaque page).

**Risque (voir section 9) :** stockage du jeton CSRF en `sessionStorage` le rend accessible au JavaScript (XSS).

### 4.7 Responsive design

**Fait vérifié :** présence de media queries (`max-width: 850px`, `380px`...) dans les CSS des pages et du layout. `DashboardLayout` gère un menu burger mobile avec fermeture par Échap. **Non vérifié** : tests sur vrais appareils / accessibilité complète.

### 4.8 Fonctionnalités terminées et inachevées (frontend)

**Fait vérifié :**

- Terminées (UI présente) : accueil marketing, login, inscription 4 étapes, vérification e-mail, mot de passe oublié/réinitialisation, tableau de bord, découverte (affichage), profil (formulaire + intérêts + préférences).
- Inachevées / placeholders : likes (`/likes` ComingSoon), messages (`/messages` ComingSoon), notifications (bouton présent dans `DashboardLayout` sans action), abonnements Premium (section marketing uniquement).
- Absence de pages : matches, blocages, photos de profil, administration, modération, suppression de compte.

---

## 5. État du backend

### 5.1 Architecture PHP

**Fait vérifié :**

- PHP 8.2.12, autoloading Composer par `classmap` sur `src/`.
- Contrôleurs statiques (méthodes `public static`), services statiques.
- Pas de couche Modèle (dossier vide) : les requêtes SQL sont écrites directement dans les contrôleurs/services.
- Pas de middleware (dossier vide) : vérification de session et d'éligibilité dupliquée dans chaque contrôleur.
- Gestion d'erreurs : `try/catch (Throwable)`, journalisation via `error_log`, réponse JSON générique 500.

### 5.2 Routes API

**Fait vérifié — `backend/src/Routes/auth.php` :**

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/verify-email`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

**Fait vérifié — `backend/src/Routes/api.php` :**

- `GET /health`, `GET /api/health`
- `GET /api/csrf-token`
- `GET /api/dashboard`
- `GET /api/profile`, `PUT /api/profile`, `PUT /api/profile/preferences`
- `GET /api/discover`, `POST /api/discover/view`
- `POST /api/interactions/action`, `GET /api/interactions/likes`, `GET /api/interactions/matches`, `POST /api/interactions/matches/end`
- `POST /api/blocks`, `DELETE /api/blocks`, `GET /api/blocks`

**Fait vérifié :** aucune route pour messages, conversations, notifications, photos, abonnements, administration, signalements, suppression de compte, gestion des rôles.

### 5.3 Contrôleurs

**Fait vérifié :**

- `AuthController` (~1250 lignes) : inscription (validation 18+, hachage, profil + intérêts + token e-mail), connexion (session DB, CSRF), déconnexion (révocation), vérification e-mail, mot de passe oublié, réinitialisation (révocation de toutes les sessions), logout.
- `DashboardController` : données du membre connecté.
- `ProfileController` : lecture/mise à jour profil, intérêts, préférences de découverte.
- `DiscoveryController` : liste paginée de profils compatibles, enregistrement de vue.
- `InteractionController` : like/pass, likes reçus, matches, fin de match, blocage/déblocage, profils bloqués.

### 5.4 Modèles

**Fait vérifié :** aucun. Le dossier `backend/src/Models` est vide. Toute la persistance est dans les contrôleurs/services.

### 5.5 Services

**Fait vérifié :**

- `DiscoveryService::findProfiles` : requête SQL complexe (filtres réciproques, blocages, matchs exclus, pagination curseur, chargement des intérêts).
- `InteractionService::applyAction` : transaction, verrouillage des profils, création de match si like réciproque, notifications (NEW_MATCH, NEW_LIKE), blocages.
- `EmailService` : PHPMailer, envoi de vérification et de réinitialisation, configuration via `.env`.

### 5.6 Middlewares

**Fait vérifié :** aucun. Le dossier `backend/src/Middleware` est vide.

### 5.7 Gestion des sessions

**Fait vérifié** (`backend/config/session.php`) :

- Cookie : `lifetime 0`, `httponly true`, `samesite Lax`, `secure` conditionnel à HTTPS.
- Nom de cookie : `AMORIA_SESSION`.
- Expiration idle 30 min, absolue 12 h.
- Vérification en base (`user_sessions`) : token hashé, non révoqué, non expiré ; sinon destruction de session.
- Mise à jour de `last_activity_at` à chaque requête.

**Hypothèse :** `session_regenerate_id` lors de l'authentification n'a pas été vérifié (lecture partielle de `AuthController::login`). À confirmer.

### 5.8 Authentification

**Fait vérifié :**

- Mots de passe hachés avec `password_hash` (PASSWORD_DEFAULT) et vérifiés avec `password_verify`.
- Validation de la complexité : minimum 8 caractères, maximum 72 octets.
- Contrôle 18+ à l'inscription (date de naissance).
- E-mail unique (contrainte DB + vérification applicative).
- Compte actif requis pour la connexion (`account_status = ACTIVE`).
- Réinitialisation de mot de passe : token à usage unique, expiration 30 min, révocation de toutes les sessions.

**Fait vérifié — absences :** pas de limitation du nombre de tentatives de connexion, pas de captcha, pas de 2FA.

### 5.9 Validation des données

**Fait vérifié :** validation manuelle dans les contrôleurs (champs obligatoires, formats e-mail, longueurs, enums gender, pays limité à la RDC). Requêtes préparées PDO (pas de concaténation SQL utilisateur). **Hypothèse :** la validation est cohérente entre frontend et backend pour la plupart des champs, sauf la biographie (frontend 1000 caractères, backend 500) — incohérence mineure.

### 5.10 Gestion des erreurs

**Fait vérifié :** toutes les routes renvoient du JSON structuré `{success, message, data}`. Les erreurs SQL sont journalisées mais masquées au client (message générique). **Risque :** `display_errors = 0` en production est correct.

### 5.11 Sécurité

**Fait vérifié :**

- Requêtes préparées PDO (`EMULATE_PREPARES = false`).
- Protection CSRF sur toutes les méthodes mutantes (routeur).
- Sessions httpOnly, Secure conditionnel.
- Mots de passe jamais renvoyés par l'API.

**Fait vérifié — vulnérabilités / mauvaises pratiques :**

- Identifiants de base de données codés en dur dans `backend/config/database.php` (`root` / vide), ignorants le `.env` pourtant chargé dans `index.php`.
- Le `.env` contient des identifiants SMTP réels (adresse Gmail + mot de passe d'application). Fichier ignoré par `.gitignore` mais présent localement ; à vérifier qu'il n'a jamais été commité (non suivi selon `git ls-files`, **fait vérifié**).
- `cookies.txt` (cookie de session capturé) est **suivi par git** (**fait vérifié**).
- `SMTPDebug = 2` dans `EmailService` (sortie verbose dans les logs).
- Pas de CORS configuré (acceptable en dev via proxy, à définir en production).
- Pas de limitation de débit.
- `/api/dashboard` renvoie le champ `email` (donnée privée selon le cahier des charges) — **fait vérifié**.
- Les dossiers vides `Models`/`Middleware` donnent une fausse impression d'architecture.

**Hypothèse :** aucune analyse statique de sécurité (SAST) n'a été exécutée.

---

## 6. État de la base de données

### 6.1 Système de gestion

**Fait vérifié :** MySQL, base `amoria_db`, encodage `utf8mb4`, accès via PDO. Connexion locale réussie en lecture seule (aucune modification effectuée).

### 6.2 Migrations et scripts SQL

**Fait vérifié :** le dossier `database/migrations` est **vide**. Aucun script SQL versionné dans le dépôt. La base locale a été créée par un moyen inconnu (probablement exécution manuelle d'un script non commité).

### 6.3 Tables présentes (base locale)

**Fait vérifié — 37 tables :**

`account_deletion_jobs`, `account_deletion_receipts`, `audit_logs`, `backup_logs`, `backup_restore_tests`, `blocks`, `conversations`, `deletion_tombstones`, `discovery_preferences`, `discovery_views`, `email_verification_tokens`, `emergency_access_responsibles`, `emergency_access_tests`, `interests`, `marketing_consents`, `matches`, `message_attachments`, `messages`, `moderation_actions`, `notification_preferences`, `notifications`, `password_reset_tokens`, `permissions`, `photo_moderation_logs`, `photos`, `plans`, `profile_actions`, `profile_interests`, `profiles`, `recovery_approvals`, `recovery_incidents`, `reports`, `role_permissions`, `roles`, `security_incident_notifications`, `subscriptions`, `user_permission_restrictions`, `user_sessions`, `users`.

### 6.4 Volumes (base locale)

**Fait vérifié :**

| Table | Lignes |
|---|---|
| users | 8 |
| profiles | 8 |
| interests | 12 |
| profile_interests | 14 |
| discovery_preferences | 1 |
| discovery_views | 3 |
| blocks | 1 |
| matches | 1 |
| notifications | 4 |
| user_sessions | 49 |
| email_verification_tokens | 8 |
| password_reset_tokens | 2 |
| roles | 3 |
| plans | 0 |
| photos | 0 |
| subscriptions | 0 |
| reports | 0 |
| conversations / messages | 0 |
| Toutes les tables d'audit, sauvegarde, modération, suppression, récupération, permissions | 0 |

### 6.5 Relations et contraintes

**Fait vérifié :**

- Clés primaires auto-incrémentées sur toutes les tables.
- Clés étrangères présentes (ex. `users.role_id → roles.id`, `profiles.user_id → users.id`, `profile_interests` composite, `matches` vers `profiles`, `messages` vers `conversations` et `profiles`, `notifications` vers `users`, `user_sessions` vers `users`, `blocks` vers `profiles`, `reports` vers `profiles`/`photos`/`messages`/`users`).
- Contraintes d'unicité : `users.email`, `users.pending_email`, `profiles.pseudonym`, `profiles.user_id`, `interests.normalized_name`, `matches (profile_a_id, profile_b_id)`, `blocks (blocker_id, blocked_id)`, `discovery_views (viewer_id, viewed_id)`, `discovery_preferences.profile_id`, `email_verification_tokens.token_hash`, `password_reset_tokens.token_hash`, `user_sessions.session_token_hash`, `roles.name`, `plans.name`.
- La contrainte `uq_match_pair` sur `(profile_a_id, profile_b_id)` garantit un seul match par paire **dans un sens** ; l'unicité dans l'autre sens dépend de la logique applicative (à vérifier dans `InteractionService`).

**Hypothèse :** la logique applicative ordonne les IDs de profil pour garantir l'unicité bidirectionnelle. À confirmer par lecture complète d'`InteractionService::applyAction` (lecture partielle effectuée).

### 6.6 Comparaison migrations ↔ modèles

**Fait vérifié :** aucune migration à comparer. Le code applicatif référence les tables `users`, `profiles`, `profile_interests`, `interests`, `discovery_preferences`, `discovery_views`, `blocks`, `matches`, `user_sessions`, `email_verification_tokens`, `password_reset_tokens`, `notifications` — toutes présentes dans la base locale. Aucune incohérence structurelle détectée pour ces tables.

**Fait vérifié — tables sans code applicatif associé :** `conversations`, `messages`, `message_attachments`, `photos`, `reports`, `moderation_actions`, `plans`, `subscriptions`, `roles`/`permissions`/`role_permissions`, `audit_logs`, `account_deletion_*`, `notification_preferences`, `marketing_consents`, `profile_actions`, `photo_moderation_logs`, `security_incident_notifications`, `recovery_*`, `backup_*`, `emergency_access_*`, `deletion_tombstones`. Le schéma prévoit des fonctionnalités non développées côté application.

### 6.7 Incohérences signalées

**Fait vérifié :**

- `plans` est vide : aucun plan Free/Premium n'est seedé, alors que le code pourrait en avoir besoin (aucun code ne l'utilise actuellement).
- `roles` contient 3 rôles mais les 8 utilisateurs ont `role_id = 1` (MEMBER) : aucun compte administrateur/modérateur n'existe.
- `notification_preferences` est vide pour tous les utilisateurs (pas de ligne par défaut).
- `gender` est `varchar(30)` côté DB mais l'application n'utilise que `MAN`/`WOMAN`.
- `profiles.city` est `NOT NULL` mais le code exige `city` non vide à l'inscription ; cohérent.
- Les utilisateurs 1-4 ont `email_verified_at = NULL` : comptes non vérifiés en base.
- Aucun index full-text / de recherche textuelle pour la découverte (filtrage SQL uniquement).

**Non vérifiable :** état de la base de production, sauvegardes, cohérence avec la base locale.

---

## 7. Tableau des fonctionnalités

| Fonctionnalité | État | Preuves / notes |
|---|---|---|
| Inscription | Implémentée (non testée de façon prouvée) | `AuthController::register`, page `Register.jsx` 4 étapes, validation 18+, intérêts. Statut "testé techniquement : à revérifier" selon docs. |
| Connexion | Implémentée (non testée de façon prouvée) | `AuthController::login`, `Login.jsx`, sessions DB + CSRF. |
| Vérification e-mail | Implémentée (non testée de façon prouvée) | `verifyEmail`, `VerifyEmail.jsx`, tokens `email_verification_tokens`. |
| Réinitialisation mot de passe | Implémentée (non testée de façon prouvée) | `forgotPassword`, `resetPassword`, `ForgotPassword.jsx`, `ResetPassword.jsx`, tokens dédiés. |
| Gestion du profil | Implémentée (non testée de façon prouvée) | `ProfileController`, `Profile.jsx`, `ProfileForm`. |
| Photos de profil | Non implémentée | Table `photos` existe, aucune route/contrôleur/UI/upload. |
| Découverte des utilisateurs | Implémentée (UI + API) | `DiscoveryController`, `Discover.jsx`, pagination curseur, filtres réciproques. |
| Likes | Partiellement implémentée | Backend `applyAction` (LIKE/PASS) + `getLikes` ; aucune UI pour liker/pass et page `/likes` en ComingSoon. |
| Matchs | Partiellement implémentée | Backend crée le match + notifications ; aucune page frontend de consultation des matchs. |
| Conversations | Non implémentée | Table `conversations` existe ; aucune route/contrôleur/UI. |
| Messagerie | Non implémentée | Tables `messages`, `message_attachments` existent ; aucune route/contrôleur/UI ; `/messages` en ComingSoon. |
| Notifications | Partiellement implémentée | Génération backend (NEW_MATCH, NEW_LIKE) dans `notifications` ; aucune API de lecture ni UI (bouton inactif). |
| Abonnements Premium | Non implémentée | Section marketing frontend uniquement ; tables `plans`/`subscriptions` vides et non utilisées. |
| Signalements | Non implémentée | Table `reports` existe ; aucune route/contrôleur/UI. |
| Modération | Non implémentée | Tables `moderation_actions`, `photo_moderation_logs` existent ; aucun workflow. |
| Administration | Non implémentée | Rôles existent mais aucun compte admin/modérateur, aucune route/UI admin. |
| Suppression de compte | Non implémentée | Champs `deletion_status` et tables de jobs existent ; aucun endpoint/UI. |

---

## 8. Problèmes identifiés

**Fait vérifié :**

1. Aucun test automatisé (backend ni frontend).
2. `npm run lint` : 2 erreurs (`react-hooks/set-state-in-effect` dans `Discover.jsx` et `Profile.jsx`) + 1 avertissement de dépendance (`loadProfile`).
3. Dossier `database/migrations` vide : schéma non versionné, impossible de recréer la base depuis le dépôt.
4. Dossiers `Models` et `Middleware` vides : architecture annoncée non matérialisée.
5. Identifiants DB codés en dur dans `backend/config/database.php` (`root` / vide), le `.env` n'est pas utilisé pour la DB.
6. `.env` contient des identifiants SMTP réels ; `SMTPDebug = 2` (verbose) dans `EmailService`.
7. `cookies.txt` (cookie de session) est suivi par git.
8. Deux implémentations frontend de l'API/CSRF (`profileService.js` vs `discoveryService.js`) incohérentes.
9. Aucune route protégée côté frontend ; protection uniquement côté API.
10. Aucune limitation de débit sur l'authentification.
11. `/api/dashboard` expose l'e-mail (donnée privée selon le cahier des charges).
12. Page Découverte sans bouton Like/Pass ; pages Likes/Messages en ComingSoon.
13. Tableau de bord affiche une section "découverte en préparation" alors que la page `/discover` existe.
14. `InterestsSelector` utilise des IDs codés en dur (1-12) supposant l'ordre de la base.
15. `frontend/index.html` : titre "frontend", `lang="en"` pour une application française.
16. Absence de `.env.example` (frontend et backend).
17. Dossiers vides inutilisés (`context`, `common`, `styles`, `utils`, `storage`).
18. Artefacts de build (`frontend/dist`) présents localement.
19. Incohérence de validation : biographie 1000 caractères côté frontend vs 500 côté backend.
20. Aucun compte administrateur/modérateur seedé (tous les utilisateurs sont MEMBER).
21. `notification_preferences` vide pour tous les utilisateurs.

**Hypothèse :**

- Le dépôt contient probablement des secrets historiques dans l'historique git (à auditer avec `git log -p`), non vérifié.

---

## 9. Risques techniques et de sécurité

**Fait vérifié :**

- Exposition de secrets dans `.env` local (SMTP) : risque si le fichier est partagé ou commité par erreur.
- Cookie de session capturé dans `cookies.txt` suivi par git : risque de réutilisation de session.
- Identifiants DB par défaut (`root` / vide) : inacceptable en production.
- Absence de migrations : risque de dérive entre environnements et de perte de schéma.
- Absence de sauvegarde/restauration automatisée (tables prévues mais aucun code).
- Absence de limitation de débit : brute force sur login possible.
- Exposition de l'e-mail via `/api/dashboard` : non-conformité avec la règle "données privées jamais exposées".
- Jeton CSRF stocké en `sessionStorage` (accessible au JS) : surface XSS.
- `SMTPDebug = 2` peut fuiter des informations SMTP dans les logs.

**Hypothèse :**

- `session_regenerate_id` non vérifié à l'authentification (risque de fixation de session).
- Aucune analyse de dépendances (Composer/npm audit) exécutée.

**Non vérifiable :**

- État de la base de production, sauvegardes existantes, exposition réseau.

---

## 10. Recommandations

1. **Base de données** : générer un dump SQL du schéma actuel comme migration initiale (`database/migrations/0001_initial_schema.sql`) et versionner toutes les évolutions futures.
2. **Secrets** : retirer `cookies.txt` du suivi git, ajouter `cookies.txt`, `*.log`, `storage/` au `.gitignore` backend ; créer `.env.example` ; faire tourner le mot de passe SMTP et la session capturée.
3. **Configuration DB** : lire les identifiants depuis `.env` dans `database.php` (cohérent avec `index.php`).
4. **Code** : supprimer `SMTPDebug = 2` (ou le conditionner à `APP_ENV=development`).
5. **Privacy** : retirer `email` de la réponse de `/api/dashboard` (ou ne l'exposer qu'au compte concerné sans nécessité).
6. **Frontend** : corriger les 2 erreurs ESLint (`set-state-in-effect`) et l'avertissement de dépendance ; unifier les services API.
7. **Routes protégées** : ajouter un wrapper de route authentifié côté React.
8. **Fonctionnalités** : implémenter Like/Pass dans `Discover.jsx`, une page Matches, la lecture des notifications (API + UI).
9. **Photos** : implémenter l'upload + modération ou retirer les attentes du schéma.
10. **Administration** : créer un script de seed pour un compte admin/modérateur et les endpoints associés.
11. **Tests** : introduire PHPUnit (ou Pest) côté backend et Vitest côté frontend ; au minimum des tests d'intégration sur l'authentification.
12. **Nettoyage** : supprimer les dossiers vides ou y placer des `.gitkeep` documentés ; mettre à jour le `README.md` (obsolète).
13. **i18n/accessibilité** : corriger `lang` et `title` dans `index.html`.

---

## 11. Liste des prochaines tâches classées par priorité

### P0 — Bloquant pour la reprise / sécurité

- [ ] Versionner le schéma DB (dump initial) et documenter la création de la base.
- [ ] Retirer les secrets/cookies du dépôt et faire tourner les identifiants SMTP.
- [ ] Passer les identifiants DB en variables d'environnement.
- [ ] Corriger les erreurs ESLint bloquantes.
- [ ] Mettre à jour le `README.md` (état réel du projet).

### P1 — Fonctionnalités cœur manquantes côté UI

- [ ] Ajouter les actions Like/Pass dans `Discover.jsx` (appel `/api/interactions/action`).
- [ ] Créer la page Matches (liste + fin de match).
- [ ] Implémenter l'API et l'UI de lecture des notifications.
- [ ] Ajouter un garde de route authentifié côté frontend.
- [ ] Unifier les services frontend API/CSRF.

### P2 — Fonctionnalités prévues non démarrées

- [ ] Messagerie et conversations (backend + frontend), avec pagination.
- [ ] Upload et modération des photos de profil.
- [ ] Signalements (formulaire + endpoints).
- [ ] Espace administration et modération.
- [ ] Suppression de compte avec période de grâce de 30 jours.
- [ ] Abonnements Premium (droits + UI), sans paiement réel.

### P3 — Qualité et industrialisation

- [ ] Tests automatisés backend (auth, profil, découverte, interactions).
- [ ] Tests frontend (composants et services).
- [ ] Limitation de débit sur login/register.
- [ ] Audit de dépendances (`composer audit`, `npm audit`).
- [ ] Vérification de l'historique git pour les secrets.
- [ ] Accessibilité et responsive (tests manuels + outils).
- [ ] Internationalisation FR/EN (prévu dans le cahier des charges).

---

## 12. Commandes utiles pour relancer le projet

**Vérifier l'environnement :**

```bash
node -v
npm -v
php -v
git --version
```

**Backend (API) — depuis la racine du projet :**

```bash
cd backend
php -S 127.0.0.1:8000 -t public
```

**Frontend (dev) :**

```bash
cd frontend
npm install
npm run dev
```

L'application frontend est servie par Vite (port 5173 par défaut) et proxifie `/api` vers le backend (port 8000).

**Vérifier la connexion à la base :**

```bash
cd backend
php test-database.php
```

**Tester l'envoi d'e-mail (envoie un vrai e-mail) :**

```bash
cd backend
php test_email.php
```

**Lint frontend :**

```bash
cd frontend
npm run lint
```

**Build frontend :**

```bash
cd frontend
npm run build
npm run preview
```

**Vérifier la syntaxe PHP d'un fichier :**

```bash
php -l backend/src/Controllers/AuthController.php
```

**Git :**

```bash
git status
git log --oneline -10
```

---

*Fin de l'audit. Document généré sans modification du projet.*

