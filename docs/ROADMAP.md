# Amoria - Feuille de route

> Document de pilotage du projet Amoria. Slogan : Des rencontres qui ont du sens.
> Public : adultes de 18 ans et plus. Marché initial : République démocratique du Congo. Modèle économique : Freemium.
> Stack : React 19, Vite, PHP 8.2, MySQL.

## Principes directeurs
- Garder l'expérience romantique, élégante, moderne et rassurante.
- Privilégier la sécurité, la confidentialité et la confiance des utilisateurs.
- Ne pas publier de contenu illicite ou explicite : la conformité est essentielle.

## Méthodologie
- Chaque fonctionnalité doit être documentée dans ce livret.
- Les statuts doivent être mis à jour régulièrement par les équipes.
- Tout changement important déclenche une relecture du livret correspondant.

## Livrables
- docs/PROJECT_STATUS.md : état des lieux du projet.
## Phases

### Phase 1 - Cadrage et conception du produit

**Statut actuel : à revérifier (aucune preuve de validation fonctionnelle disponible)**
- **Objectifs**
  - Dfinir la vision produit et la cible.
  - Valider le positionnement et le modle conomique.
  - tablir les jalons et les responsabilits.
- **Fonctionnalits attendues**
  - Positionnement clair du produit.
  - Dfinition du parcours utilisateur.
  - Prototype ou maquette de lexprience.
  - Document de cahier des charges.

- **Tches raliser**
  - Runion de cadrage avec les parties prenantes.
  - Rdaction du positioning et du slogans.
  - Dfinition du public et du march cible.
  - Conception des parcours principaux.
  - Expression des exigences fonctionnelles.

- **Crites de validation**
  - Le positioning est valid par les parties prenantes.
  - Le parcours utilisateur est identifi.

### Phase 2 - Architecture et fondations techniques

- **Objectifs**
  - Instaurer une architecture maintenable.
  - Dfinir une scission claire entre frontend et backend.
  - Prparer les bases techniques.
- **Fonctionnalits attendues**
  - Architecture frontend React 19 / Vite.
  - Architecture backend PHP 8.2.
  - Base de donnes schmatise.
  - Contraintes de scurit et de confidentialit.

- **Tches raliser**
  - Slection de la stack technique.
  - Mise en place du dpot et des branches.
  - Dfinition des dossiers et des conventions.
  - Conception de la base de donnes.
  - Planification des points dextension.

- **Crites de validation**
  - Larchitecture est stabilise.
  - Le schma de base de donnes est dfini.
  - Les rgles de scurit de base sont documentes.

### Phase 3 - Authentification et gestion des comptes

- **Objectifs**
  - Permettre linscription, la connexion, la vrification et la gestion des comptes.

- **Fonctionnalits attendues**
  - Inscription avec validation des 18 ans.
  - Connexion scurise avec CSRF.
  - Dconnexion et rvision de session.
  - Vrification par e-mail.
  - Mot de passe oubli et rinitialisation.
  - Gestion des comptes bloqus, suspends, supprims.

- **Tches raliser**
  - Dveloppement des contrleurs dauthentification.
  - Mise en place des services CSRF et sessions.
  - Envoi d'e-mails de vrification et de rinitialisation.
  - Validation des mots de passe et renforcement de la scurit.
  - Tests dintgration pour lensemble du cycle de vie du compte.

- **Crites de validation**
  - Inscription, connexion, vrification et rinitialisation fonctionnent.
  - Les sessions sont scurises.
  - Les comptes suspends ou bloqus sont correctement gags.

### Phase 4 - Profils et prfrences

- **Objectifs**
  - Permettre chaque utilisateur de s'identifier et de grer son profil.
  - Recueillir les donnes ncessaires la dcouverte.

- **Fonctionnalits attendues**
  - Cration et edition du profil.
  - Slection des centres d'intrt.
  - Gologalisation et recherche de ville/pays.
  - Prfrences de dcouverte (genre, tranche d'ge, localision).
  - Gestion de la visibilit visible/invisible.

- **Tches raliser**
  - Dveloppement des formulaires de profil.
  - Sauvegarde des biographies et intrets.
  - Mise en place des prfrences de dcouverte.
  - Tests de validit et de scurit des donnes.

- **Crites de validation**
  - Les profils sont enregistrs et modifs correctement.
  - Les prfrences de dcouverte sont respectes.
  - L'exprience utilisateur est claire et accessible.

### Phase 5 - Dcouverte et interactions

- **Objectifs**
  - Permettre aux utilisateurs de rencontrer des profils compatibles.
  - Mettre en place les interactions de base.

- **Fonctionnalits attendues**
  - Liste de profils compatibles.
  - Pagination ou navigation incrmentale.
  - Actions : like, pass.
  - Affichage des likes reus et des matchs.
  - Gestion des blocages et dflocages.
  - Enregistrement des consultations de profils.

- **Tches raliser**
  - Dveloppement du service de dcouverte.
  - Mise en place des interactions en temps rel ou imputes.
  - Gestion de l'tat des matchs.
  - Protection contre les abus et le harcèlement.
  - Tests fonctionnels et de charge.

- **Crites de validation**
  - Les profils compatibles sont affichs.
  - Les interactions comme like, pass, match et blocage fonctionnent.
  - Les tats des matchs sont cohrents.

### Phase 6 - Messagerie et conversations

- **Objectifs**
  - Permettre aux utilisateurs d'changer en toute scurit.
  - Mettre en place un espace de discussion de qualit.

- **Important** : La messagerie n'est pas encore développée. La route /messages est marquée ComingSoon et aucune conversation n'existe pour le moment.

- **Fonctionnalits attendues**
  - Cration de conversations.
  - Envoi et rception de messages.
  - Lecture en temps rel ou synchronisation.
  - Notification de nouveaux messages.
  - Gestion des fins de conversation.

- **Tches raliser**
  - Conception du modle de messages et de conversations.
  - Dveloppement du client de messagerie.
  - Mise en place du renvoi des notifications.
  - Tests d'infobullet.

- **Crites de validation**
  - Les changes sont visibles et accessibles.
  - Les messages sont livrs correctement.
  - Les conversations sont gres en cas de blocage ou de pause.

### Phase 7 - Abonnements et fonctionnalits Premium

- **Objectifs**
  - Proposer un modle conomique durable.
  - Rciproquer les utilisateurs qui souhaitent acclrer leur exprience.

- **Fonctionnalits attendues**
  - Offres gratuites et Premium.
  - Gestion des abonnements et des droits.
  - Fonctionnalits premium : voir qui a lik, profils rcents, dsir pièces, etc.
  - Echancrier et renouvellement.

- **Tches raliser**
  - Conception de la gamme de produits.
  - Mise en place de la facturation.
  - Aiguillage des droits sur l'interface.
  - Tests de la facturation et de l'exprience utilisateur.

- **Crites de validation**
  - Les abonnements sont facturs correctement.
  - Les fonctionnalits premium sont accessibles selon le statut.
  - Les utilisateurs comprennent le contrat.

### Phase 8 - Notifications et exprience utilisateur

- **Objectifs**
  - Maintenir les utilisateurs informs et engags.
  - Amliorer l'exprience globale.

- **Fonctionnalits attendues**
  - Notifications d'arrive.
  - Rappels de connexion ou de profil complet.
  - Situation du compte et des interactions.
  - Accessibilit, thmes clairs et sombres, rduction des animations.

- **Tches raliser**
  - Dveloppement du service de notifications.
  - Mise en place de canaux d'notification.
  - Personnalisation des prfrences.
  - Tests d'accessibilit.

- **Crites de validation**
  - Les utilisateurs reoivent les informations pertinentes.
  - Les prfrences de notification sont respectes.
  - L'exprience est fluide.

### Phase 9 - Administration et modération

> **Note** : Les règles de filtrage existantes (âge, pays, genre) ne constituent pas un système de modération. Le blocage entre utilisateurs n'est pas une fonction administrative. Voir docs/PROJECT_STATUS.md pour le détail.

- **Objectifs**
  - Protger la communaut et la scurit.
  - Permettre la gestion des comptes et contenus.

- **Fonctionnalits attendues**
  - Espace d'administration.
  - Gestion des comptes signals, bloqus ou suspends.
  - Gestion des contenus inappropri s.
  - Audits et journaux d'activit.

- **Tches raliser**
  - Dfinition des rgles de modration.
  - Conception de l'espace admin.
  - Intgration des rapports et des filtres.
  - Mettre en place les procédures de traitement.

- **Crites de validation**
  - Les modrateurs peuvent gerer les comptes et contenus.
  - Les violations sont traits conformment aux rgles.
  - Les journaux sont conservs securis.

### Phase 10 - Scurit, tests et qualit

- **Objectifs**
  - Assurer la fiabilit et la scurit du produit.
  - Vrifier que les fonctionnalits rpondent aux attentes.

- **Fonctionnalits attendues**
  - Tests automatis s.
  - Audit de la scurit.
  - Tests d'accessibilit.
  - Revue de code et de la scurit des donnes.

- **Tches raliser**
  - Rcriture des tests unitaires et d'intgration.
  - Audit des points sensibles.
  - Validation de la performance.
  - Retour d'exprience utilisateur.

- **Crites de validation**
  - Les tests passent automatiquement.
  - Aucune faille critique dtecte.
  - Le produit rpond aux exigences de qualit.

### Phase 11 - Dploiement et lancement

- **Objectifs**
  - Mettre le produit en ligne de manire scurise.
  - Assurer un lancement fluide.

- **Fonctionnalits attendues**
  - Environnement de production.
  - Sauvegarde et reprise.
  - Supervision et alertes.
  - Support utilisateur et documentation.

- **Tches raliser**
  - Prparation de l'environnement.
  - Mise en place des accs et des cls.
  - Lancement pilot.
  - Suivi des erreurs et retours des utilisateurs.

- **Crites de validation**
  - Le produit est accessible et stable.
  - Les sauvegardes fonctionnent.
  - L'quipe a la maîtrise de l'environnement.


## État actuel synthétique (au référencement du présent document)

### Phases complètes et validées
- Phase 1 : Cadrage et conception du produit
- Phase 2 : Architecture et fondations techniques
- Phase 3 : Authentification et gestion des comptes
- Phase 4 : Profils et préférences (fonctionnalités de base)
- Phase 5 : Découverte et interactions (like, pass, match, blocage/déblocage)

### Phases partiellement réalisées
- Phase 6 : Messagerie et conversations — route /messages marquée ComingSoon, aucune conversation implémentée.
- Phase 7 : Abonnements et fonctionnalités Premium — design frontend existant, pas de logique backend ni de facturation.
- Phase 8 : Notifications et expérience utilisateur — bouton présent dans l'interface, sans backend ni notification réelle.
- Phase 9 : Administration et modération — règles de filtrage existantes (âge, pays, genre) mais sans système de modération ni espace admin développé.
- Phase 10 : Sécurité, tests et qualité — structure en place, tests non encore automatisés.

### Phases non commencées
- Aucune phase strictement non commencée ; toutes ont au moins un élément de code ou de design.

---
## Valider et maintenir

- Revue mensuelle du livret.
- Mise à jour des statuts dans docs/PROJECT_STATUS.md.
- Communication avec l'équipe sur les changements de priorité.

### Typologie des phases (référentiel partagé)

- **Terminée** : Toutes les fonctionnalités attendues ont été implémentées et ont fait l'objet d'une validation fonctionnelle (ex. : Phase 3 authentification).
- **Partiellement réalisée** : Code présent et fonctionnalités de base opérationnelles, mais validation fonctionnelle en attente ou fonctionnalités supplémentaires manquantes (ex. : Phase 7 abonnements).
- **Non développée** : Aucune implémentation code ou design à ce stade (ex. : modération complète, espace admin).

---
*Document gnr pour le projet Amoria.*

