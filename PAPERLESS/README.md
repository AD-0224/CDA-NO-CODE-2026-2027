# PAPERLESS — Assistant Administratif & Coffre-fort Numérique

## Français

PAPERLESS est un assistant administratif et coffre-fort numérique local-first destiné aux particuliers (actifs, étudiants, retraités et indépendants) pour centraliser leurs justificatifs officiels et anticiper leurs dates d'échéance. L'application stocke les documents exclusivement dans le navigateur (`IndexedDB` / `localStorage`) et interroge les APIs publiques de l'État pour certifier les organismes et localiser les guichets de proximité.

---

### Stack technique

- Piste choisie : Piste Avancée — Astro + React + Tailwind CSS + Axios
- Modules Node utilisés : `astro`, `@astrojs/react`, `react`, `react-dom`, `tailwindcss`, `@tailwindcss/vite`, `axios`, `lucide-react`, `gsap`
- Suivi de projet (Kanban) : `<https://trello.com/invite/b/6b0845a58f48e677d9089abd/ATTI37d0bc4f5e893375c75857a80e02b55a841B973D/paperless>`

---

### Livrables présents dans ce dépôt

1. Idée du projet (rédigée à la main, sans IA) : `docs/presentation-idee.md`
2. Wireframes papier / maquette : `docs/wireframes/`
3. Design System : `docs/design-system/` (`design-system.html` et `tokens.css`)
4. Skills IA : `.agent/skills/design-system-paperless/SKILL.md`
5. Code source : `src/`

---

### Fonctionnalités

- Coffre-fort numérique local avec persistance `IndexedDB` et `localStorage`
- Tableau de bord de conformité dynamique avec diagramme Donut 360° et alertes prioritaires
- Vérification d'organismes et auto-complétion SIRET en direct via `recherche-entreprises.api.gouv.fr` (Axios)
- Localisation des guichets publics et identification cadastrale via la Géoplateforme IGN (`data.geopf.fr` & `apicarto.ign.fr`)
- Générateur de filigrane sécurisé (export Canvas `.png`) et Mode Guichet plein écran haute lisibilité
- Export des échéances au format calendrier `.ics` et sauvegarde complète `.json`
- Accessibilité intégrée : lecture vocale au survol (TTS), mode écrit Sourds & Malentendants et thème sombre

---

### Structure

```
PAPERLESS/
├── .agent/
│   └── skills/
│       └── design-system-paperless/
│           └── SKILL.md
├── docs/
│   ├── design-system/
│   │   ├── design-system.html
│   │   └── tokens.css
│   ├── wireframes/
│   │   └── croquis-a-recopier.md
│   └── presentation-idee.md
├── src/
│   ├── components/
│   │   └── PaperlessApp.jsx
│   ├── layouts/
│   │   └── Layout.astro
│   ├── pages/
│   │   └── index.astro
│   ├── services/
│   │   └── apiClient.js
│   └── styles/
│       └── global.css
├── astro.config.mjs
├── package.json
└── README.md
```

---

### Installation et lancement en local

```bash
npm install
npm run dev
```

---

### API externe utilisée et fonctionnement

- Endpoints interrogés :
  - `https://recherche-entreprises.api.gouv.fr/search` (Annuaire officiel des entreprises & administrations — DINUM / INSEE)
  - `https://data.geopf.fr/geocodage/search/` (Géoplateforme BAN / IGN)
  - `https://apicarto.ign.fr/api/cadastre/parcelle` (API Cadastre IGN)
  - `https://etablissements-publics.api.gouv.fr/v3/communes/{citycode}/mairie+centre_impots_fonciers+cpam`
- Méthode et paramètres : `GET` via `axios.get()` avec les paramètres `q` et `per_page=5` (pour la recherche SIRET) ou `q` et `limit=1` (pour le géocodage d'adresse)
- Données exploitées : `nom_complet`, `siege.siret`, `siren`, `properties.citycode`, `properties.label`, `section`, `numero`, `contenance`, `nom`, `adresses`, `telephone`
- Gestion des erreurs : blocs `try / catch / finally` isolés dans `src/services/apiClient.js` avec états de chargement et messages explicites dans l'interface

---

### Présentation des fonctions

| Fonction | Description |
|---|---|
| `searchOfficialCompanies` | Interroge l'annuaire officiel de l'État (`api.gouv.fr`) via Axios pour auto-compléter l'organisme et son SIRET |
| `searchAddressBAN` | Normalise une adresse postale et récupère ses coordonnées GPS ainsi que son code INSEE (`data.geopf.fr`) |
| `getCadastreParcelle` | Identifie la section cadastrale, le numéro de parcelle et la surface à partir des coordonnées GPS (`apicarto.ign.fr`) |
| `getPublicEstablishments` | Récupère les mairies, centres des finances publiques et CPAM d'une commune par code INSEE |
| `getDaysRemaining` | Calcule le nombre exact de jours restants avant expiration pour déterminer le statut du document |
| `downloadICSFile` | Génère et télécharge un rappel calendrier standard `.ics` programmé 15 jours avant l'échéance |
| `hashPasswordSHA256` | Chiffre localement l'empreinte du mot de passe via l'API Web Crypto (`SHA-256`) |

---

### Exemple de sortie

```
[Axios] GET https://recherche-entreprises.api.gouv.fr/search?q=Mairie+de+Courbevoie
-> Résultat : COMMUNE DE COURBEVOIE | SIRET : 21920026800015

[Conformité] Total : 6 | Conformes : 4 (67%) | Sous 30j : 1 (17%) | Expirés : 1 (17%) | Sérénité : 75%
[Export] echeance-passeport-biometrique.ics généré avec succès.
```

---

### Licence

Projet sous licence MIT — libre à vous de l'utiliser, le modifier et le partager.

---

## English

PAPERLESS is a local-first administrative assistant and digital vault built for individuals (employees, students, retirees, and freelancers) to centralize official documents and track expiration deadlines. All files remain stored locally in the browser (`IndexedDB` / `localStorage`) while French public open-data APIs certify issuing organizations and locate nearby public offices.

---

### Tech Stack

- Chosen Track: Advanced Track — Astro + React + Tailwind CSS + Axios
- Node Modules Used: `astro`, `@astrojs/react`, `react`, `react-dom`, `tailwindcss`, `@tailwindcss/vite`, `axios`, `lucide-react`, `gsap`
- Project Tracking (Kanban): `<https://trello.com/invite/b/6b0845a58f48e677d9089abd/ATTI37d0bc4f5e893375c75857a80e02b55a841B973D/paperless>`

---

### Deliverables in This Repository

1. Project Idea (handwritten, without AI): `docs/presentation-idee.md`
2. Paper Wireframes / Mockups: `docs/wireframes/`
3. Design System: `docs/design-system/` (`design-system.html` and `tokens.css`)
4. AI Skills: `.agent/skills/design-system-paperless/SKILL.md`
5. Source Code: `src/`

---

### Features

- Local-first document vault with `IndexedDB` & `localStorage` persistence
- Dynamic compliance dashboard with 360° SVG donut chart & priority alerts
- Real-time company & SIRET verification via `recherche-entreprises.api.gouv.fr` (Axios)
- Public office locator & cadastral parcel lookup via IGN Geoplatform (`data.geopf.fr` & `apicarto.ign.fr`)
- Security watermark generator (HTML5 Canvas `.png` export) & high-contrast Counter Mode (*Mode Guichet*)
- `.ics` calendar deadline export & full `.json` vault backup / restore
- Accessibility support: hover Text-to-Speech (TTS), Deaf/Hard-of-Hearing written card mode, and dark mode

---

### Structure

```
PAPERLESS/
├── .agent/
│   └── skills/
│       └── design-system-paperless/
│           └── SKILL.md
├── docs/
│   ├── design-system/
│   │   ├── design-system.html
│   │   └── tokens.css
│   ├── wireframes/
│   │   └── croquis-a-recopier.md
│   └── presentation-idee.md
├── src/
│   ├── components/
│   │   └── PaperlessApp.jsx
│   ├── layouts/
│   │   └── Layout.astro
│   ├── pages/
│   │   └── index.astro
│   ├── services/
│   │   └── apiClient.js
│   └── styles/
│       └── global.css
├── astro.config.mjs
├── package.json
└── README.md
```

---

### Installation & Local Execution

```bash
npm install
npm run dev
```

---

### External API & Architecture

- Queried Endpoints:
  - `https://recherche-entreprises.api.gouv.fr/search` (French State Company & Administration Directory — DINUM / INSEE)
  - `https://data.geopf.fr/geocodage/search/` (IGN Address Geoplatform BAN)
  - `https://apicarto.ign.fr/api/cadastre/parcelle` (IGN Cadastral API)
  - `https://etablissements-publics.api.gouv.fr/v3/communes/{citycode}/mairie+centre_impots_fonciers+cpam`
- Method & Parameters: `GET` via `axios.get()` with `q` and `per_page=5` (for SIRET lookup) or `q` and `limit=1` (for address geocoding)
- Exploited Data Fields: `nom_complet`, `siege.siret`, `siren`, `properties.citycode`, `properties.label`, `section`, `numero`, `contenance`, `nom`, `adresses`, `telephone`
- Error Handling: `try / catch / finally` blocks isolated inside `src/services/apiClient.js` with UI loading and error states

---

### Function Overview

| Function | Description |
|---|---|
| `searchOfficialCompanies` | Queries the French State directory (`api.gouv.fr`) via Axios to autocomplete issuer names and SIRET numbers |
| `searchAddressBAN` | Normalizes French postal addresses and retrieves GPS coordinates + INSEE city codes (`data.geopf.fr`) |
| `getCadastreParcelle` | Identifies cadastral section, parcel number, and surface area from GPS coordinates (`apicarto.ign.fr`) |
| `getPublicEstablishments` | Fetches local town halls, tax offices, and CPAM branches by INSEE city code |
| `getDaysRemaining` | Computes exact remaining days before a document expires to assign its status color |
| `downloadICSFile` | Generates and downloads a standard `.ics` calendar reminder 15 days prior to expiration |
| `hashPasswordSHA256` | Hashes user credentials locally using the browser Web Crypto API (`SHA-256`) |

---

### Sample Output

```
[Axios] GET https://recherche-entreprises.api.gouv.fr/search?q=Mairie+de+Courbevoie
-> Match: COMMUNE DE COURBEVOIE | SIRET: 21920026800015

[Compliance] Total: 6 | Valid: 4 (67%) | Due <30d: 1 (17%) | Expired: 1 (17%) | Serenity: 75%
[Export] echeance-passeport-biometrique.ics generated successfully.
```

---

### License

MIT License — feel free to use, modify and share.