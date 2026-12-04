# PAPERLESS — Assistant Administratif & Coffre-fort Numérique

> Application web **Local-First** de gestion administrative personnelle, de suivi des échéances documentaires et d'archivage sécurisé, conçue avec **Astro**, **React**, **Tailwind CSS** et **Axios**.

---

## Version Française

### 1. Présentation du Projet

**PAPERLESS** est un assistant administratif personnel pensé pour simplifier la gestion des papiers du quotidien tout en garantissant une confidentialité totale des données.

* **Le problème résolu :** Les particuliers dispersent souvent leurs justificatifs (pièce d'identité, facture d'énergie, avis d'imposition, contrôle technique, attestation de droits) entre leurs e-mails, leurs téléchargements et des dossiers papier, au risque d'oublier une date d'expiration ou d'envoyer des copies non protégées par e-mail.
* **La solution proposée :** Centraliser toutes ses pièces justificatives dans un **coffre-fort numérique 100 % local** (aucun document n'est envoyé sur un serveur tiers), anticiper les renouvellements grâce à un indicateur de sérénité et préparer ses démarches selon son profil (*Actif*, *Étudiant*, *Retraité*, *Secteur Privé*).

#### Fonctionnalités principales

* **Tableau de bord & Score de sérénité :** Calcul automatique de la validité des pièces (*Conformes*, *À renouveler sous 30 jours*, *Expirées*) avec alertes prioritaires.
* **Coffre-fort numérique local (`IndexedDB`) :** Archivage des justificatifs par catégorie (*Identité*, *Logement*, *Banque & Impôts*, *Véhicule*, *Santé & Social*), recherche instantanée (`Ctrl+K`) et certification automatique de l'organisme émetteur (SIRET).
* **Protection anti-usurpation & Présentation :** Génération d'une copie filigranée personnalisée (`.png` via Canvas) avant envoi par e-mail et **Mode Guichet** plein écran haute lisibilité pour présenter un document face à un agent administratif.
* **Démarches guidées & Guichets publics :** Vérification automatique des pièces prêtes ou manquantes selon le profil de l'utilisateur, localisation des Mairies et Centres des Finances Publiques de proximité, et export des échéances au format calendrier (`.ics`).

---

### 2. Stack Technique

| Couche | Technologies | Rôle |
| :--- | :--- | :--- |
| **Framework & UI** | `Astro v7`, `React 19`, `Tailwind CSS v4`, `GSAP 3` | Architecture en îles interactives (`client:load`), interface éditoriale sobre et animations fluides |
| **Client HTTP & APIs** | `Axios` (`src/services/apiClient.js`) | Interrogation de 4 APIs publiques ouvertes de l'État français (sans clé API requise) |
| **Stockage & Sécurité** | `IndexedDB`, `localStorage`, `Web Crypto API` | Persistance locale RGPD, empreinte `SHA-256`, filigrane `Canvas` (`.png`) et export `.ics` |

---

### 3. Arborescence & Livrables du Dépôt

```text
PAPERLESS/
├── .agent/
│   └── skills/
│       └── design-system-paperless/
│           └── SKILL.md                # Livrable 4 : Règles de cadrage UI & accessibilité WCAG
├── docs/
│   ├── presentation-idee.md            # Livrable 1 : Problème, cible, solution & API (sans IA)
│   ├── wireframes/                     # Livrable 2 : Croquis Desktop (1280px) & Mobile (375px)
│   └── design-system/                  # Livrable 3 : Catalogue UI & Tokens
│       ├── design-system.html          # Vitrine HTML/CSS des 21 composants
│       ├── tokens.css                  # Variables CSS contrastées WCAG AA/AAA
│       └── design-tokens.json          # Export standard W3C
├── src/
│   ├── components/                     # Composants interactifs React (.jsx)
│   ├── layouts/                        # Gabarit HTML Astro (Layout.astro)
│   ├── pages/                          # Point d'entrée (index.astro)
│   └── services/
│       └── apiClient.js                # Service HTTP Axios isolé (4 APIs de l'État)
├── package.json
└── README.md
```

* **Suivi Kanban :** Disponible dans l'onglet **Projects** du dépôt GitHub (ou `[https://trello.com/invite/b/6b0845a58f48e677d9089abd/ATTI37d0bc4f5e893375c75857a80e02b55a841B973D/paperless]`).

---

### 4. Installation et Lancement

```bash
# 1. Cloner le dépôt
git clone https://github.com/AD-0224/PAPERLESS.git
cd PAPERLESS

# 2. Installer les dépendances Node.js
npm install

# 3. Lancer le serveur de développement local (http://localhost:4321)
npm run dev

# 4. Générer le build de production
npm run build
```

---

### 5. APIs Externes Utilisées et Séparation avec la Logique Locale

Les **dates d'expiration** des documents sont renseignées manuellement par l'utilisateur lors de l'archivage et calculées localement en JavaScript (`getDaysRemaining`). Les **4 APIs publiques de l'État** servent uniquement à certifier les organismes et localiser les données administratives :

```text
[Saisie Organisme] ──▶ 1. API Entreprises (INSEE) ──▶ Nom officiel + SIRET

[Saisie Adresse]   ──▶ 2. API Géoplateforme BAN   ──▶ Coordonnées [lon, lat] + Code INSEE (citycode)
                                │
                                ├──▶ 3. API Cadastre IGN (via [lon, lat])     ──▶ Section, Parcelle, Surface m²
                                └──▶ 4. API Annuaire Service Public (citycode) ──▶ Mairie, Impôts, Téléphone
```

#### Détail des 4 endpoints (`src/services/apiClient.js`)

1. **API Recherche d'Entreprises**
   * **Endpoint :** `GET https://recherche-entreprises.api.gouv.fr/search`
   * **Paramètres :** `q` (nom de l'organisme saisi, min. 3 caractères) et `per_page=5`
   * **Données extraites :** `nom_complet` et `siege.siret` pour certifier l'émetteur de la pièce.
2. **API Géoplateforme BAN (IGN)**
   * **Endpoint :** `GET https://data.geopf.fr/geocodage/search/`
   * **Paramètres :** `q` (adresse postale ou commune) et `limit=1`
   * **Données extraites :** Adresse normalisée, coordonnées `[lon, lat]` et `citycode` (pivot pour les 2 APIs suivantes).
3. **API Cadastre IGN**
   * **Endpoint :** `GET https://apicarto.ign.fr/api/cadastre/parcelle`
   * **Paramètres :** `geom` (objet GeoJSON `Point` construit avec `[lon, lat]`)
   * **Données extraites :** `section`, `numero` de parcelle et `contenance` (m²) dans le module Fiscalité.
4. **API Annuaire de l'Administration**
   * **Endpoint :** `GET https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records`
   * **Paramètres :** `where=code_insee_commune="{citycode}"` et `limit=6`
   * **Données extraites :** Nom, adresse, téléphone et lien officiel des guichets publics (Mairie, Finances Publiques).

> **Gestion des erreurs :** Toutes les requêtes HTTP sont isolées dans `src/services/apiClient.js` via `axios.get()` et encadrées par des blocs `try / catch / finally` pour afficher un indicateur de chargement et une alerte lisible en cas de coupure réseau.

---

## English Version

### 1. Project Overview

**PAPERLESS** is a personal administrative assistant designed to simplify everyday paperwork management while guaranteeing full data privacy.

* **Problem Solved:** Individuals often scatter essential documents (ID card, passport, utility bills, tax notices, vehicle inspection, health insurance certificates) across emails, downloads, and paper folders—risking missed expiration dates or identity theft when sending unprotected scans.
* **Proposed Solution:** Centralize all supporting documents inside a **100% local digital vault** (zero external file storage), anticipate renewals through a conformity dashboard, and prepare administrative procedures tailored to the user's profile (*Employed*, *Student*, *Retired*, *Self-Employed*).

#### Key Features

* **Conformity Dashboard & Serenity Score:** Automatic tracking of document validity (*Valid*, *Expiring within 30 days*, *Expired*) with priority renewal alerts.
* **Local Digital Vault (`IndexedDB`):** Categorized storage (*Identity*, *Housing*, *Banking & Tax*, *Vehicle*, *Health & Social*), instant search (`Ctrl+K`), and automatic issuer SIRET verification.
* **Anti-Spoofing Watermark & Counter Mode:** On-the-fly custom diagonal watermark generator (`.png` via HTML5 Canvas) for secure sharing and high-contrast **Counter Mode** for in-person administration desks.
* **Guided Procedures & Local Public Offices:** Automatic document readiness checklist by user profile, nearby Town Hall and Tax Office locator, and iCalendar (`.ics`) deadline export.

---

### 2. Tech Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Framework & UI** | `Astro v7`, `React 19`, `Tailwind CSS v4`, `GSAP 3` | Interactive island architecture (`client:load`), clean editorial UI, and smooth transitions |
| **HTTP Client & APIs** | `Axios` (`src/services/apiClient.js`) | Queries 4 open French State endpoints (no API key required) |
| **Local Storage & Security** | `IndexedDB`, `localStorage`, `Web Crypto API` | Privacy-first local persistence, `SHA-256` hashing, `Canvas` `.png` watermarks, and `.ics` export |

---

### 3. Deliverables & Repository Structure

```text
PAPERLESS/
├── .agent/
│   └── skills/
│       └── design-system-paperless/
│           └── SKILL.md                # Deliverable 4: UI & WCAG governance rules
├── docs/
│   ├── presentation-idee.md            # Deliverable 1: Pitch, target audience & API choice
│   ├── wireframes/                     # Deliverable 2: Desktop (1280px) & Mobile (375px) sketches
│   └── design-system/                  # Deliverable 3: UI Catalog & Design Tokens
│       ├── design-system.html          # One-page HTML/CSS showcase of 21 UI components
│       ├── tokens.css                  # WCAG AA/AAA verified CSS custom properties
│       └── design-tokens.json          # W3C standard token export
├── src/
│   ├── components/                     # Interactive React components (.jsx)
│   ├── layouts/                        # Astro HTML layout (Layout.astro)
│   ├── pages/                          # Root entry page (index.astro)
│   └── services/
│       └── apiClient.js                # Isolated Axios HTTP client (4 State APIs)
├── package.json
└── README.md
```

* **Kanban Board:** Available in the repository **Projects** tab (or `[https://trello.com/invite/b/6b0845a58f48e677d9089abd/ATTI37d0bc4f5e893375c75857a80e02b55a841B973D/paperless]`).

---

### 4. Installation & Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/AD-0224/PAPERLESS.git
cd PAPERLESS

# 2. Install dependencies
npm install

# 3. Start the development server (http://localhost:4321)
npm run dev

# 4. Build for production
npm run build
```

---

### 5. External APIs & Local Logic Separation

Document **expiration dates** are entered manually by the user and computed locally in JavaScript (`getDaysRemaining`). The **4 French State open APIs** are strictly used to verify official issuers and retrieve local administrative data:

```text
[Issuer Input]  ──▶ 1. Company Directory API  ──▶ Official Name + SIRET

[Address Input] ──▶ 2. BAN Geoplatform API    ──▶ Coordinates [lon, lat] + INSEE citycode
                           │
                           ├──▶ 3. IGN Cadastral API (via [lon, lat])     ──▶ Section, Parcel, Area (m²)
                           └──▶ 4. Public Administration API (citycode)   ──▶ Town Hall, Tax Office, Phone
```

#### Endpoints Overview (`src/services/apiClient.js`)

1. **Company Directory API**
   * **Endpoint:** `GET https://recherche-entreprises.api.gouv.fr/search`
   * **Parameters:** `q` (issuer name, min. 3 chars) and `per_page=5`
   * **Extracted data:** `nom_complet` and `siege.siret` to certify document issuers.
2. **BAN Geoplatform API (IGN)**
   * **Endpoint:** `GET https://data.geopf.fr/geocodage/search/`
   * **Parameters:** `q` (street address or city) and `limit=1`
   * **Extracted data:** Normalized address, `[lon, lat]` coordinates, and INSEE `citycode`.
3. **IGN Cadastral API**
   * **Endpoint:** `GET https://apicarto.ign.fr/api/cadastre/parcelle`
   * **Parameters:** `geom` (GeoJSON `Point` built from `[lon, lat]`)
   * **Extracted data:** Cadastral `section`, parcel `numero`, and `contenance` (m²).
4. **Public Administration Directory API**
   * **Endpoint:** `GET https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records`
   * **Parameters:** `where=code_insee_commune="{citycode}"` and `limit=6`
   * **Extracted data:** Name, postal address, phone number, and official URL of local public offices.

> **Error Handling:** All HTTP requests are isolated inside `src/services/apiClient.js` using `axios.get()` wrapped in `try / catch / finally` blocks with loading states and user-friendly fallback alerts.