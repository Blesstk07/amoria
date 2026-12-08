# Amoria - état des lieux du projet

> Document d'état des lieux maintenu par les équipes. Nom : Amoria. Slogan : Des rencontres qui ont du sens. Public : adultes de 18 ans et plus. Marché initial : République démocratique du Congo. Modèle économique : Freemium. Stack : React 19, Vite, PHP 8.2, MySQL.

> Avertissement important : ne considérer une fonctionnalité comme opérationnelle que si elle a été réellement testée. La simple existence du code ne suffit pas.

## Règles de lecture du statut

- Ne pas considérer une fonctionnalité comme opérationnelle simplement parce que son code existe.
- Distinguer impérativement : code implémenté, testé techniquement, validé fonctionnellement, à tester, non développé.
- Conserver une approche réaliste : chaque fonctionnalité fait l'objet d'un suivi de son état réel.

## Fonctionnalités présentes dans le code (code implémenté)
Chaque ligne suit ce modèle : libellé : description du code. Statut : code implémenté. [Testé techniquement : ...]. [Validé fonctionnellement : ...].

- **Inscription** (auth) : contrôleurs, validation 18 ans, hachage, profil et intérêts. Statut : code implémenté. Testé techniquement : à revérifier (preuve détaillée non disponible). Validé fonctionnellement : à revérifier (preuve détaillée non disponible).
- **Connexion / déconnexion** (auth) : login, logout, sessions, CSRF. Statut : code implémenté. Testé techniquement : à revérifier (preuve détaillée non disponible). Validé fonctionnellement : à revérifier (preuve détaillée non disponible).
- **Vérification e-mail, mot de passe oublié, réinitialisation** : services email, tokens, pages frontend. Statut : code implémenté. Testé techniquement : à revérifier (preuve détaillée non disponible). Validé fonctionnellement : à revérifier (preuve détaillée non disponible).
- **Profil** : contrôleurs, formulaires frontend, sauvegarde des biographies et intérêts. Statut : code implémenté. Testé techniquement : à revérifier (preuve détaillée non disponible). Validé fonctionnellement : à revérifier (preuve détaillée non disponible).
- **Préférences de découverte** : contrôleurs, sauvegarde et consultation. Statut : code implémenté. Testé techniquement : à revérifier (preuve détaillée non disponible). Validé fonctionnellement : à revérifier (preuve détaillée non disponible).
- **Découverte de profils** : contrôleurs, service frontend, pagination et filtres de compatibilité. Statut : code implémenté. Testé techniquement : à revérifier (preuve détaillée non disponible). Validé fonctionnellement : à revérifier (preuve détaillée non disponible).
- **Interactions** : like, pass, likes reçus, matches, fin de match, blocage/déblocage. Statut : code implémenté. Testé techniquement : à revérifier (preuve détaillée non disponible). Validé fonctionnellement : à revérifier (preuve détaillée non disponible).
- **Services** : Discovery, Interaction, Email (PHPMailer), CSRF. Statut : code implémenté. Testé techniquement : à revérifier (preuve détaillée non disponible). Validé fonctionnellement : à revérifier (preuve détaillée non disponible).
- **Tableau de bord** : contrôleur, layout frontend, affichage du membre et de son statut. Statut : code implémenté. Testé techniquement : à revérifier (preuve détaillée non disponible). Validé fonctionnellement : à revérifier (preuve détaillée non disponible).
- **Messagerie** : la route /messages a été déclarée comme ComingSoon, sans implémentation de conversation. Statut : code implicite : route déclarée. Testé techniquement : non applicable (fonctionnalité en ComingSoon). Validé fonctionnellement : non.

## Fonctionnalités testées techniquement

- **Inscription** : formulaire, validation des 18 ans, traitement, récupération de l'utilisateur créé. Statut : à revérifier (preuve détaillée non disponible).
- **Connexion** : formulaire, récupération CSRF, envoi des identifiants, redirection vers le tableau de bord. Statut : à revérifier (preuve détaillée non disponible).
- **Déconnexion** : demande, réception, invalidation de la session et récupération du token CSRF. Statut : à revérifier (preuve détaillée non disponible).
- **Profil** : récupération, modification, enregistrement des intérêts, affichage des erreurs de chargement. Statut : à revérifier (preuve détaillée non disponible).
- **Préférences de découverte** : sauvegarde, récupération, validation des âges et des filtres. Statut : à revérifier (preuve détaillée non disponible).
- **Découverte** : récupération de la liste de profils, pagination, enregistrement des consultations. Statut : à revérifier (preuve détaillée non disponible).
- **Interactions (Like/Pass) et Matchs** : envoi, réception, génération de match, récupération des likes/matchs. Statut : à revérifier (preuve détaillée non disponible).
- **Blocage et déblocage** : demande, réception, récupération de la liste des profils bloqués. Statut : à revérifier (preuve détaillée non disponible).
- **Tableau de bord** : récupération des informations du membre et affichage du statut de compte. Statut : à revérifier (preuve détaillée non disponible).
- **Services** : création de token CSRF, envoi d'e-mail de vérification, enregistrement d'interaction, blocage, déblocage et fin de match. Statut : à revérifier (preuve détaillée non disponible).

## Fonctionnalités validées fonctionnellement

Aucune fonctionnalité n'est actuellement validée fonctionnellement avec preuve identifiable. Toutes les affirmations de validation fonctionnelle nécessitent une preuve détaillée qui n'est pas disponible dans l'historique de travail.

### Transitions des matchs (observées dans le code, à confirmer par des tests)

- **ACTIVE → BLOCKED** : lorsqu'un utilisateur bloque un autre utilisateur, le match passe de l'état ACTIVE à l'état BLOCKED.
- **BLOCKED → ENDED** : lors du déblocage, le match passe de l'état BLOCKED à l'état ENDED.
- **Aucun retour automatique à ACTIVE** : un match ENDED ne redevient pas automatiquement ACTIVE. Une nouvelle rencontre nécessite de nouvelles interactions réciproques.
- **Conservation des conversations et messages après blocage** : reste à vérifier lorsque la messagerie sera développée.

## Fonctionnalités à tester

- **Messagerie** : aucune conversation n'existe lors du test précédent. La conservation des conversations et des messages après blocage reste à tester. **Action : tester manuellement le blocage/déblocage et vérifier si les messages sont conservés lorsque la messagerie sera développée.**
- **Notifications** : le bouton notification est présent dans DashboardLayout mais sans route ni backend. **Action : développer le backend et la route.**
- **Abonnements Premium** : design frontend présent, sans logique ni backend. **Action : développer le backend de facturation et les droits.**
- **Profilage / modération** : à revérifier (preuve détaillée non disponible).

## Fonctionnalités non développées

- **Messagerie / conversations** : aucune réalisation de conversation ou envoi de messages. Statut : non démarré.
- **Abonnements Premium** : aucune logique backend, pas de facturation, pas de droits. Statut : non démarré.
- **Notifications** : bouton présent dans DashboardLayout mais sans route ni backend. Statut : non démarré (amélioration possible).

### Distinction entre filtrage, blocage, signalement, modération et administration

- **Règles de filtrage des profils** (âge ≥ 18 ans, pays RD Congo, genre MAN/WOMAN) : ces règles sont implémentées dans le code (AuthController, DiscoveryController, ProfileController) mais ne constituent pas un système de modération à part entière.
- **Blocage entre utilisateurs** : fonctionnalité implémentée dans le code. Ce n'est pas une fonction administrative.
- **Signalement des profils et contenus** : aucun mécanisme de signalement développé.
- **Modération administrative** : aucune règle de modération formelle, aucun contenu mature traité.
- **Espace d'administration** : aucun espace admin développé, pas de gestion de comptes admin.

## Problèmes techniques connus
- **Identifiants SMTP** : le fichier .env contient des identifiants SMTP. Ne pas copier ces identifiants. Ne pas modifier les secrets. Ne pas publier aucune information sensible. Une vérification de Git et une rotation éventuelle des identifiants sont nécessaires.
- **Migrations SQL** : le dossier database/migrations est vide. La base de données MySQL locale contient déjà des tables et des données. L'état de la base de production n'a pas encore été vérifié.
- **Configuration DB** : credentials par défaut (root / vide) dans database.php. À ne pas utiliser en production.
- **Erreurs ESLint identifiées dans le code frontend** :
  - **Discover.jsx** : erreur `react-hooks/set-state-in-effect`.
  - **Profile.jsx** : erreur `react-hooks/set-state-in-effect`.
  - **Profile.jsx** : avertissement sur la dépendance `loadProfile`.

## Risques techniques et actions prioritaires
### Risques
- Exposition des identifiants SMTP dans .env sans rotation.
- Absence de migrations versionnées pour la base de données MySQL.
- Credentials par défaut (root / vide) en dur dans la configuration.
- État de la base de données de production non vérifié.

### Actions prioritaires
- Vérifier Git et éventuellement rotationner les identifiants SMTP exposés dans .env.
- Mettre en place des migrations SQL versionnées pour la base MySQL locale et vérifier l'état de la base de production.
- Remplacer les credentials par défaut par des valeurs sécurisées provenant de variables d'environnement.
- Développer la messagerie et les conversations avec les tests nécessaires.
- Développer les fonctionnalités abonnements Premium et l'espace d'administration avec modération.
- Réviser mensuellement ce document et mettre à jour les statuts des fonctionnalités.

---
*Document genere pour le projet Amoria.*


