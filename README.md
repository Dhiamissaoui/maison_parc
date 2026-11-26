# Maison Parc

**Application web de gestion de parc informatique**

Maison Parc permet de centraliser, suivre et gérer tous les équipements d'une organisation : ordinateurs, imprimantes, serveurs, vidéoprojecteurs et matériel réseau. L'application suit une architecture 3-tiers (frontend, backend, base de données) et peut être déployée sur VMware Workstation et OpenStack.

> Projet académique réalisé dans le cadre du module *Virtualisation et Cloud Computing* (3ᵉ année GLSI).

<img width="1917" height="870" alt="cap 1" src="https://github.com/user-attachments/assets/f0eadcbe-c4e8-4335-ab6a-28bd8fb0aa9a" />
<img width="1917" height="875" alt="cap 3" src="https://github.com/user-attachments/assets/eefb275d-da9e-41ad-86cf-3a4c03304812" />
<img width="1917" height="877" alt="cap 2" src="https://github.com/user-attachments/assets/805273f6-da79-4460-b039-534a154c9846" />



---

## Fonctionnalités

- **Tableau de bord** : nombre d'équipements, valeur totale du parc, répartition par catégorie et par état.
- **Inventaire** : liste paginée avec recherche, filtres (catégorie, état) et tri.
- **Gestion complète** : ajouter, consulter, modifier et supprimer un équipement (avec confirmation).
- **Validation des données** côté client et côté serveur, avec messages en français.
- **Code d'inventaire** généré automatiquement s'il n'est pas renseigné.
- **Interface moderne** : responsive (ordinateur et mobile), thème clair et sombre, navigation au clavier.

---

## Architecture

```
Navigateur ──► Frontend (React) ──► Backend (Node.js / Express) ──► Base de données (MongoDB Atlas)
                      HTTP / JSON                API REST                      BSON
```

| Couche | Rôle | Technologies |
|---|---|---|
| Frontend | Interface utilisateur | React, React Router, Vite |
| Backend | API REST et logique métier | Node.js, Express, Mongoose |
| Base de données | Stockage des équipements | MongoDB Atlas |

Le frontend communique uniquement avec l'API : seul le backend accède à la base de données.

---

## Démarrage rapide

**Prérequis :** Node.js 20 ou supérieur et un cluster MongoDB Atlas (ou MongoDB local).

```bash
# 1. Installer les dépendances
npm run install:all

# 2. Configurer le backend
cp server/.env.example server/.env
# puis renseigner MONGO_URI et CLIENT_ORIGIN dans server/.env

# 3. Charger des données de démonstration (optionnel)
npm run seed

# 4. Lancer l'application
npm run dev
```

- Application : http://localhost:5173
- API : http://localhost:5000/api/health

---

## API REST

| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/api/equipments` | Lister, rechercher, filtrer et trier |
| `GET` | `/api/equipments/:id` | Consulter un équipement |
| `POST` | `/api/equipments` | Ajouter un équipement |
| `PUT` / `PATCH` | `/api/equipments/:id` | Modifier un équipement |
| `DELETE` | `/api/equipments/:id` | Supprimer un équipement |
| `GET` | `/api/stats` | Statistiques du tableau de bord |
| `GET` | `/api/health` | État du service |

---

## Structure du projet

```
maison-parc/
├─ client/     # Frontend React (Vite)
├─ server/     # Backend Express + modèles Mongoose
└─ package.json
```

---

## Déploiement

L'application est déployée sur trois machines indépendantes, sur VMware Workstation puis sur OpenStack :

| Machine | Rôle | Services |
|---|---|---|
| VM 1 | Frontend | Nginx + build React |
| VM 2 | Backend | Node.js + PM2 |
| VM 3 | Base de données | MongoDB |

Nginx sert l'interface et redirige les appels `/api` vers le backend.

---

## Tests

Un script de tests de l'API vérifie 10 scénarios (création, lecture, modification, recherche, filtre, suppression, erreurs 404 et 422) :

```bash
node server/scripts/smoke.js
```

---

## Perspectives

- Authentification et rôles (administrateur, technicien)
- Import et export CSV
- Étiquettes QR pour le suivi du matériel
- Photos des équipements

---

## Auteur

**Dhia Missaoui** — Étudiant en Gestion des Logiciels et Systèmes d'Information, développeur MERN
