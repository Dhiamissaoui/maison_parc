# Maison Parc — Gestion de parc informatique

Application web 3-tiers de gestion d'un parc informatique, développée avec la stack **MERN** (MongoDB Atlas, Express, React, Node.js) et une interface inspirée de **Material Design 3** dans une direction visuelle « luxe discret » (ivoire chaud, encre, or champagne, sauge, argile).

Projet réalisé dans le cadre du module **Virtualisation et Cloud Computing** (3ᵉ année GL / SI / IOT).

---

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Architecture](#architecture)
3. [Stack technique](#stack-technique)
4. [Arborescence](#arborescence)
5. [Démarrage rapide](#démarrage-rapide)
6. [Configuration MongoDB Atlas](#configuration-mongodb-atlas)
7. [Variables d'environnement](#variables-denvironnement)
8. [API REST](#api-rest)
9. [Modèle de données](#modèle-de-données)
10. [Scripts npm](#scripts-npm)
11. [Tests et vérifications](#tests-et-vérifications)
12. [Déploiement VMware / OpenStack](#déploiement-vmware--openstack)
13. [Design system et accessibilité](#design-system-et-accessibilité)
14. [Limites et perspectives](#limites-et-perspectives)

---

## Fonctionnalités

- **Tableau de bord** : total d'équipements, valeur cumulée du parc, taux de disponibilité, répartition par catégorie et par état, matériel à surveiller, derniers ajouts.
- **Inventaire complet** :
  - recherche plein texte (nom, code, marque, modèle, numéro de série, localisation, affectation) ;
  - filtres par catégorie et par état, tri (récent, ancien, nom, valeur croissante/décroissante) ;
  - pagination serveur avec métadonnées ;
  - vue liste-détail (panneau latéral sur grand écran, dialogue plein écran sur mobile).
- **CRUD** : création, consultation, modification et suppression avec confirmation explicite.
- **Validation double** : règles côté client (messages en français, focus sur le premier champ en erreur) et côté serveur (Mongoose + gestionnaire d'erreurs centralisé).
- **Code d'inventaire** généré automatiquement (`INV-…` / `SRV-…`) s'il est laissé vide.
- **UX** : thème clair/sombre persistant, navigation adaptative (rail latéral / barre inférieure), arrière-plan 3D animé discret, notifications snackbar, états de chargement, d'erreur et de liste vide, liens profonds (`/equipements?focus=<id>`).
- **Accessibilité** : navigation clavier, focus visible, dialogues natifs `<dialog>`, libellés et erreurs associés aux champs, états communiqués par icône + texte (jamais par la couleur seule), respect de `prefers-reduced-motion`.

---

## Architecture

```
┌─────────────────────────┐      HTTP /api       ┌──────────────────────────┐      TCP 27017 (TLS)     ┌────────────────────┐
│  Niveau présentation    │  ──────────────────▶ │   Niveau application     │  ───────────────────────▶  │  Niveau données    │
│  React 19 + Vite 6      │                      │   Node.js + Express 4    │                            │  MongoDB Atlas     │
│  (navigateur)           │  ◀────────────────── │   Mongoose 8 + REST      │  ◀───────────────────────  │  (M0 / M10 / …)    │
└─────────────────────────┘        JSON          └──────────────────────────┘        BSON               └────────────────────┘
        VM1 / instance 1                                VM2 / instance 2                    VM3 / service cloud
```

- Le frontend consomme uniquement l'API REST ; aucune connexion directe à MongoDB depuis le navigateur.
- Le backend est le seul composant à détenir `MONGO_URI` (secret côté serveur).
- En développement, Vite proxifie `/api` vers `http://localhost:5000` (aucun CORS à gérer).
- En production, deux options : proxy inverse Nginx `/api` vers la VM backend (recommandé), ou `VITE_API_URL` pointant directement vers l'API avec `CLIENT_ORIGIN` configuré.

---

## Stack technique

| Couche | Technologies |
|---|---|
| Frontend | React 19, React Router 7, Vite 6, CSS personnalisé piloté par tokens |
| Backend | Node.js, Express 4, Mongoose 8, Helmet, CORS, Morgan, dotenv |
| Base de données | MongoDB Atlas (cloud), MongoDB Community possible en VM |
| Outillage | npm workspaces légers (`client/`, `server/`), Nodemon, concurrently, mongodb-memory-server (démo locale) |

---

## Arborescence

```
maison-parc/
├─ client/                     # Application React (Vite)
│  ├─ src/
│  │  ├─ components/           # Backdrop3D, Icon, StatusBadge, dialogues, formulaires, toast…
│  │  ├─ hooks/                # useEquipments, useStats, useHealth, useTheme…
│  │  ├─ lib/                  # api.js (client REST), constantes, formatage
│  │  ├─ pages/                # Dashboard, EquipmentPage, NotFound
│  │  ├─ styles/               # tokens.css, base.css, layout.css, components.css, pages.css
│  │  ├─ App.jsx               # Coquille applicative (rail, app bar, bottom nav)
│  │  └─ main.jsx              # Routage + thème + toasts
│  └─ vite.config.js           # Proxy /api en développement
├─ server/                     # API Express
│  ├─ scripts/
│  │  ├─ dev-memory.js         # Démo locale avec MongoDB en mémoire
│  │  └─ smoke.js              # Tests de fumée de l'API (10 vérifications)
│  ├─ src/
│  │  ├─ config/               # Connexion Mongo, constantes métier
│  │  ├─ controllers/          # list/get/create/update/delete + statistiques
│  │  ├─ middleware/           # Gestion d'erreurs centralisée
│  │  ├─ models/Equipment.js   # Schéma Mongoose et validation
│  │  ├─ routes/               # /api/equipments, /api/stats
│  │  ├─ seed/                 # Jeu de données de démonstration (18 équipements)
│  │  ├─ app.js                # Application Express
│  │  └─ server.js             # Démarrage + arrêt gracieux
│  └─ .env.example
├─ package.json                # Scripts racine (install:all, dev, build…)
└─ README.md
```

---

## Démarrage rapide

### Prérequis

- Node.js **20 ou supérieur** et npm
- Un cluster **MongoDB Atlas** accessible (ou l'option démo en mémoire, voir plus bas)

### Installation

```bash
# 1. Dépendances (racine, serveur, client)
npm run install:all

# 2. Configuration du backend
cp server/.env.example server/.env
#    puis éditer server/.env : MONGO_URI, CLIENT_ORIGIN

# 3. Jeu de données de démonstration (optionnel mais recommandé)
npm run seed

# 4. Démarrage simultané de l'API et du frontend
npm run dev
```

- Frontend : <http://localhost:5173>
- API : <http://localhost:5000/api/health>

### Démo locale sans Atlas

Pour tester sans cluster, un script lance une instance MongoDB **en mémoire** (données perdues à l'arrêt) :

```bash
npm --prefix server run dev:memory
npm run dev:client
```

> Le script `dev:memory` est réservé à la démonstration locale. La configuration de production reste pilotée par `MONGO_URI` (Atlas).

---

## Configuration MongoDB Atlas

1. Créer un compte sur <https://www.mongodb.com/atlas> puis un cluster gratuit **M0**.
2. **Database Access** : créer un utilisateur dédié (ex. `maisonparc`) avec un mot de passe fort, rôle *Read and write to any database* limité à la base du projet.
3. **Network Access** : autoriser l'adresse IP publique de la machine (ou de la VM) qui exécute le backend. En production, ne jamais ouvrir `0.0.0.0/0`.
4. **Connect → Drivers** : copier la chaîne de connexion et y insérer le nom de la base :

```env
MONGO_URI=mongodb+srv://maisonparc:<mot_de_passe>@cluster0.xxxxx.mongodb.net/maison_parc?retryWrites=true&w=majority
```

5. Vérifier la connexion :

```bash
npm --prefix server run seed
# → "MongoDB connecté : ... / base maison_parc"
```

> Aucun identifiant n'est fourni dans ce dépôt. `server/.env` est ignoré par Git et doit rester confidentiel.

---

## Variables d'environnement

### `server/.env`

| Variable | Description | Exemple |
|---|---|---|
| `PORT` | Port d'écoute de l'API | `5000` |
| `NODE_ENV` | Environnement | `development` / `production` |
| `MONGO_URI` | Chaîne de connexion MongoDB Atlas (avec nom de base) | `mongodb+srv://…/maison_parc?retryWrites=true&w=majority` |
| `CLIENT_ORIGIN` | Origines autorisées par CORS, séparées par des virgules (`*` accepté) | `http://localhost:5173,http://192.168.10.11` |

### `client/.env` (optionnel)

| Variable | Description | Exemple |
|---|---|---|
| `VITE_API_URL` | URL de base de l'API. Vide = proxy Vite en dev, `/api` en production derrière Nginx | `http://192.168.10.12:5000/api` |

---

## API REST

Base : `/api`

| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | État du service et de la connexion MongoDB |
| `GET` | `/equipments` | Liste paginée, filtrable et triable |
| `GET` | `/equipments/:id` | Fiche d'un équipement |
| `POST` | `/equipments` | Création (201) |
| `PUT` / `PATCH` | `/equipments/:id` | Mise à jour |
| `DELETE` | `/equipments/:id` | Suppression |
| `GET` | `/stats` | Agrégats du tableau de bord |

### Paramètres de `GET /equipments`

| Paramètre | Valeurs | Défaut |
|---|---|---|
| `search` | Texte libre (échappé, insensible à la casse) | — |
| `category` | `Ordinateur`, `Imprimante`, `Serveur`, `Vidéoprojecteur`, `Équipement réseau`, `Autre` | toutes |
| `status` | `En service`, `En maintenance`, `En panne`, `Retiré` | tous |
| `sort` | `recent`, `oldest`, `name`, `price-asc`, `price-desc` | `recent` |
| `page` | Entier ≥ 1 | `1` |
| `limit` | Entier 1–100 | `8` |

Réponse :

```json
{
  "data": [ { "id": "…", "name": "…", "inventoryCode": "INV-…", "…": "…" } ],
  "meta": {
    "page": 1,
    "limit": 8,
    "total": 18,
    "totalPages": 3,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

### Exemples

```bash
# Recherche + filtre + tri
curl "http://localhost:5000/api/equipments?search=macbook&category=Ordinateur&sort=price-desc"

# Création
curl -X POST http://localhost:5000/api/equipments \
  -H "Content-Type: application/json" \
  -d '{"name":"Dell Latitude 7440","category":"Ordinateur","status":"En service","location":"Direction des SI · Bureau 3.2","brand":"Dell","price":3200}'

# Mise à jour partielle
curl -X PATCH http://localhost:5000/api/equipments/<id> \
  -H "Content-Type: application/json" \
  -d '{"status":"En maintenance"}'

# Suppression
curl -X DELETE http://localhost:5000/api/equipments/<id>
```

### Format des erreurs

| Statut | Cas | Corps |
|---|---|---|
| `400` | Identifiant MongoDB invalide | `{ "error": { "message": "…" } }` |
| `404` | Ressource ou route inconnue | `{ "error": { "message": "…" } }` |
| `409` | Code d'inventaire déjà utilisé | `{ "error": { "message": "Ce code d'inventaire est déjà utilisé." } }` |
| `422` | Validation métier | `{ "error": { "message": "…", "details": { "champ": "…" } } }` |
| `500` | Erreur interne | `{ "error": { "message": "…" } }` |

---

## Modèle de données

Collection `equipments` :

| Champ | Type | Règles |
|---|---|---|
| `name` | String | requis, 2–80 caractères |
| `inventoryCode` | String | unique, majuscules, `[A-Z0-9-]`, 2–24 caractères, généré si vide |
| `category` | Enum | liste des 6 catégories |
| `brand`, `model` | String | facultatifs (≤ 60) |
| `serialNumber` | String | facultatif, majuscules (≤ 60) |
| `status` | Enum | 4 états |
| `location` | String | requis (≤ 80) |
| `assignedTo` | String | facultatif (≤ 80) |
| `purchaseDate` | Date | facultative, pas dans le futur |
| `price` | Number | ≥ 0, en dinars tunisiens |
| `notes` | String | ≤ 500 |
| `createdAt`, `updatedAt` | Dates | gérés par Mongoose |

Index : `inventoryCode` (unique), `category`, `status`, index texte sur les champs de recherche.

---

## Scripts npm

| Commande | Effet |
|---|---|
| `npm run install:all` | Installe les dépendances racine, serveur et client |
| `npm run dev` | Lance l'API (Nodemon) et Vite en parallèle |
| `npm run dev:server` | API seule |
| `npm run dev:client` | Frontend seul |
| `npm run seed` | Charge les 18 équipements de démonstration dans Atlas |
| `npm run build` | Build de production du frontend (`client/dist`) |
| `npm start` | Démarre l'API en mode production |
| `npm --prefix server run dev:memory` | Démo locale avec MongoDB en mémoire |

---

## Tests et vérifications

### Tests de fumée de l'API

Avec l'API démarrée :

```bash
node server/scripts/smoke.js
```

Le script vérifie : création, génération automatique de code, lecture, mise à jour, recherche, filtre, statistiques, suppression, 404 après suppression et validation 422. Résultat attendu : **10/10 PASS**. Il nettoie les enregistrements créés.

### Vérification de l'interface

Les parcours suivants ont été validés dans Chrome (headless, via Puppeteer) aux largeurs **1440 px** et **390 px**, en thème clair et sombre, sans erreur console :

- tableau de bord et agrégats ;
- liste, recherche débouncée, filtre catégorie/état, tri, pagination ;
- panneau de détail, dialogue mobile plein écran ;
- création, modification, suppression avec confirmation et snackbars ;
- états vide, chargement, erreur API ;
- bascule de thème et persistance ;
- ouverture des dialogues au clavier, fermeture par `Échap` ;
- navigation dans les menus avec `Entrée`, flèches, `Origine`/`Fin` et retour du focus sur le déclencheur ;
- mise à l'échelle du texte à 200 % et affichage à 320 px sans débordement horizontal de la page (seuls le tableau et les puces défilent horizontalement, comme prévu).

### Contraste (WCAG AA, valeurs mesurées)

| Paire | Ratio |
|---|---|
| Texte principal / surface (clair) | 16,28:1 |
| Texte secondaire / surface (clair) | 8,26:1 |
| Blanc / bouton principal (clair) | 6,85:1 |
| Texte principal / surface (sombre) | 14,54:1 |
| Texte secondaire / surface (sombre) | 11,07:1 |
| Encre / bouton principal (sombre) | 8,31:1 |

Toutes les paires sémantiques principales dépassent **4,5:1** (3:1 pour les éléments graphiques).

---

## Déploiement VMware / OpenStack

Architecture cible : trois machines virtuelles (ou instances OpenStack) sur le même réseau privé.

| Rôle | Hôte | Services | Ports exposés |
|---|---|---|---|
| Frontend | VM1 / instance 1 | Nginx + build `client/dist` | `80` (HTTP), `22` (SSH) |
| Backend | VM2 / instance 2 | Node.js + PM2, API Express | `5000` (uniquement depuis VM1), `22` |
| Base | VM3 / instance 3 | MongoDB Atlas (cloud) ou MongoDB Community | `27017` (réseau privé) ou sortie Internet vers Atlas |

Exemple de plan d'adressage (à adapter à votre environnement) :

```
192.168.10.11  VM1 — frontend
192.168.10.12  VM2 — backend
192.168.10.13  VM3 — base de données
```

### 1. Backend (VM2)

```bash
sudo apt update && sudo apt install -y nodejs npm
git clone <votre-depot> maison-parc && cd maison-parc
npm run install:all
cp server/.env.example server/.env
nano server/.env        # MONGO_URI Atlas + CLIENT_ORIGIN=http://192.168.10.11

npm --prefix server run seed
sudo npm install -g pm2
pm2 start server/src/server.js --name maison-parc-api
pm2 save && pm2 startup
```

Vérifier : `curl http://192.168.10.12:5000/api/health`

### 2. Frontend (VM1)

Option recommandée : proxy inverse Nginx (même origine, pas de CORS).

```bash
cd maison-parc
npm run install:all
npm run build            # génère client/dist
sudo cp -r client/dist/* /var/www/maison-parc/
```

`/etc/nginx/sites-available/maison-parc` :

```nginx
server {
    listen 80;
    server_name _;
    root /var/www/maison-parc;
    index index.html;

    location /api/ {
        proxy_pass http://192.168.10.12:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/maison-parc /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Avec ce montage, laisser `VITE_API_URL` vide : le client appelle `/api`, résolu par Nginx.

Variante sans proxy : builder avec `VITE_API_URL=http://192.168.10.12:5000/api`, et renseigner `CLIENT_ORIGIN=http://192.168.10.11` côté backend.

### 3. Base de données (VM3)

**Option Atlas (retenue pour ce projet)** : aucune installation sur VM3 ; la VM3 représente le niveau « base de données » logique. Autoriser dans Atlas l'IP publique de sortie de VM2 et limiter les droits au strict nécessaire.

**Option MongoDB Community sur VM3** (si le rendu exige une base auto-hébergée) :

```bash
sudo apt install -y mongodb-org
sudo systemctl enable --now mongod
# bindIp: 192.168.10.13 dans /etc/mongod.conf
```

Puis côté backend :

```env
MONGO_URI=mongodb://192.168.10.13:27017/maison_parc
```

### 4. OpenStack

- Créer trois instances (image Ubuntu 22.04/24.04, flavor `m1.small` minimum).
- **Security group frontend** : `22` depuis votre IP, `80` depuis `0.0.0.0/0`.
- **Security group backend** : `22` depuis votre IP, `5000` uniquement depuis le groupe frontend.
- **Security group base** : `22` depuis votre IP, `27017` uniquement depuis le groupe backend (si MongoDB auto-hébergé).
- Associer une **floating IP** au frontend ; les échanges backend/base restent sur le réseau privé.
- Pour Atlas : autoriser l'IP publique de l'instance backend (ou de la passerelle NAT) dans *Network Access*.

### 5. Exploitation

- Configurer `NODE_ENV=production` et un utilisateur MongoDB dédié.
- Sauvegardes Atlas activées ; exports réguliers pour l'option auto-hébergée.
- Journaux : `pm2 logs maison-parc-api`, `/var/log/nginx/`.
- Ne jamais versionner `server/.env` ni exposer `MONGO_URI` côté client.

---

## Design system et accessibilité

### Fondations Material 3

- **Tokens sémantiques** (`client/src/styles/tokens.css`) : rôles `primary`, `secondary`, `tertiary`, `error`, `success`, `warning`, surfaces et variantes, contours, ombres, formes, espacements, durées et courbes d'animation.
- **Thèmes** : clair et sombre complets, appliqués via `data-theme` et mémorisés dans `localStorage`.
- **Typographie** : Fraunces (titres, éditorial) + Manrope (interface), échelle fluide avec `clamp()`.
- **Formes** : échelle allant du petit rayon (`0.375rem`) aux surfaces pleinement arrondies (`999px`), utilisée selon la hiérarchie et non par défaut.
- **Élévation** : ombres discrètes réservées aux surfaces flottantes (dialogues, menus, panneau de détail).
- **État** : couches d'état (survol/pression) et transitions courtes ; aucun effet purement décoratif sur les données.

### Arrière-plan 3D

`client/src/components/Backdrop3D.jsx` dessine un réseau filaire d'icosaèdre en rotation lente, entouré d'un champ de particules, derrière l'interface :

- canvas 2D avec projection perspective maison (aucune dépendance WebGL) ;
- palettes claire et sombre dérivées des tokens, opacité faible pour rester lisible sous le contenu ;
- densité plafonnée (DPR ≤ 2), redimensionnement géré (ResizeObserver), boucle `requestAnimationFrame` ;
- image fixe (aucune animation) lorsque `prefers-reduced-motion: reduce` est actif ;
- purement décoratif : `aria-hidden`, `pointer-events: none`, contenu au-dessus via `z-index`.

### Interface épurée

Le tableau de bord ouvre sur un en-tête unique (titre, sous-titre, deux actions) suivi de quatre indicateurs, sans bannière décorative ni double marque. Le rail latéral affiche des libellés courts en majuscules sur une seule ligne, et les filtres/actions restent visibles sans défilement horizontal de la page.

### Adaptativité

| Largeur | Navigation | Inventaire |
|---|---|---|
| ≥ 900 px | Rail latéral | Tableau |
| < 900 px | Barre inférieure | Cartes |
| ≥ 1180 px | Rail latéral | Liste + panneau de détail |
| < 1180 px | Rail ou barre | Dialogue de détail plein écran |

Les points de rupture sont gérés en CSS (`layout.css`, `pages.css`) et en JavaScript lorsque le rendu doit changer (`useMediaQuery`), sans jamais masquer une action essentielle.

### Accessibilité (revue effectuée)

- Cibles interactives : **44 px minimum** sur pointeur tactile (`pointer: coarse`).
- Contraste : paires principales ≥ 4,5:1 (voir tableau ci-dessus).
- Focus : `:focus-visible` global, ordre logique, lien d'évitement vers `#main-content`.
- Sémantique : boutons icône dotés d'un nom accessible, dialogues natifs `<dialog>` (piège de focus géré par le navigateur), menus `role="menu"` + `menuitemradio`, `aria-expanded`/`aria-haspopup`.
- Formulaires : `label` explicite, `aria-invalid`, `aria-describedby`, messages d'erreur reliés au champ, données conservées en cas d'erreur serveur.
- État non chromatique : chaque statut combine icône + libellé ; les graphiques sont doublés d'une légende textuelle.
- Mouvement : `prefers-reduced-motion` neutralise animations et transitions.
- Annonces : snackbars dans une région `aria-live`, résumé de filtres également annoncé.

---

## Limites et perspectives

- **Authentification et rôles** non implémentés (ajout possible : JWT, rôles admin/technicien, journal d'audit).
- **Import/export CSV** et génération d'étiquettes QR à envisager pour un usage terrain.
- **Photos de matériel** : stockage objet (S3/MinIO) à intégrer.
- **Atlas** nécessite une connexion Internet depuis le backend ; l'option MongoDB auto-hébergée est documentée pour un déploiement entièrement hors ligne.
- La démo `dev:memory` réinitialise les données à chaque redémarrage.

---

## Licence et usage

Projet académique — module *Virtualisation et Cloud Computing*. Le code peut être adapté et étendu dans le cadre du cours. Les identifiants MongoDB Atlas sont à fournir par l'utilisateur et ne doivent jamais être commités.
#   m a i s o n _ p a r c  
 