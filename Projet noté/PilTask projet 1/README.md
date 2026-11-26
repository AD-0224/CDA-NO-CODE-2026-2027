# PilTask

**Medication adherence & daily schedule tracker.**  
*« Ne soyez plus perdu dans votre traitement, profitez de votre tranquillité d'esprit programmée. »*

[![English](https://img.shields.io/badge/Docs-English-1B4D3E?style=flat-square)](#english)
[![Français](https://img.shields.io/badge/Docs-Français-B5894C?style=flat-square)](#français)
[![Stack](https://img.shields.io/badge/Stack-Astro%20%7C%20React%20%7C%20Tailwind-1E242B?style=flat-square)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-5C6670?style=flat-square)](#license)

---

## English

### Product Overview
**PilTask** is a privacy-first, client-side medication schedule and prescription management web/mobile application. Designed around low cognitive load and editorial HealthTech ergonomics, it turns complex daily prescriptions into a clear 24-hour chronological timeline with contextual meal-timing cues, stock tracking, and caregiver sharing.

### Key Capabilities
- **24-Hour Chronological Timeline:** Real-time daily intake schedule with meal-timing indicators (*À jeun*, *Pendant le repas*, *Au coucher*), live current-time marker, and daily completion progress.
- **Overdue Intake Recovery:** Contextual alert banner for missed doses with immediate one-click confirmation or snooze actions.
- **Inventory & Lifecycle Management:** Multi-tab treatment tracker (*À arrêter*, *Bientôt*, *Passés*) with monospace pill-count indicators (`JetBrains Mono`) to anticipate renewals.
- **Prescription & Caregiver Mode:** Centralized prescription view featuring duplicate/interaction checks, native PDF print export, and one-click caregiver link sharing.
- **Dual Viewport Architecture & Dark Mode:** Dedicated Desktop (`PilTaskWeb.jsx`) and Mobile (`PilTaskMobile.jsx`) interfaces backed by a unified Light/Dark Design System (`#FAF7F2` / `#111614` / `#1B4D3E`).

### Technical Architecture & Decisions
- **Zero External API Dependency:** All clinical schedules, stock counters, and prescription states run locally on the client to guarantee offline resilience, instant responsiveness, and strict data privacy.
- **Island Architecture (Astro + React):** Astro serves lightweight static shells while hydrating interactive React islands (`useState`, `useMemo`) only where state updates occur.
- **Design System Tokens:** Built on Tailwind CSS with custom semantic tokens, editorial serif headings (*Fraunces*), clean UI sans-serif (*Plus Jakarta Sans*), and tabular monospace metrics (*JetBrains Mono*).

### Quick Start

```bash
git clone https://github.com/AD-0224/piltask.git
cd piltask
npm install
npm run dev
```

The local development server runs at `http://localhost:4321`.

### Roadmap
- [ ] Client-side persistence via `localStorage` / `IndexedDB` with encrypted JSON backup export
- [ ] Unified responsive shell automatically switching between Desktop and Mobile layouts
- [ ] Progressive Web App (PWA) manifest and Service Worker for offline mobile installation

### License
Distributed under the MIT License. See `LICENSE` for more information.

---

## Français

### Présentation du produit
**PilTask** est une application web et mobile de suivi d'observance thérapeutique et de gestion d'ordonnances, conçue selon une approche *privacy-first* (100 % côté client). Pensée pour réduire la charge mentale des patients, elle transforme des prescriptions complexes en une frise chronologique claire sur 24h intégrant les repères de repas, le suivi des stocks et le partage aidant.

### Fonctionnalités principales
- **Frise chronologique 24h :** Planification horaire des prises avec indicateurs de repas (*À jeun*, *Pendant le repas*, *Au coucher*), marqueur temporel en direct et jauge d'observance journalière.
- **Gestion des retards :** Bandeau d'alerte contextuel en cas d'oubli permettant de valider la prise en un clic ou de reporter le rappel.
- **Suivi des stocks et fins de traitement :** Gestionnaire à trois vues (*À arrêter*, *Bientôt*, *Passés*) avec compteurs de comprimés restants en police monospace (`JetBrains Mono`) pour anticiper les renouvellements.
- **Ordonnance complète & Mode Aidant :** Vue centralisée des prescriptions intégrant la détection de doublons/interactions, l'export PDF natif et le partage rapide d'un lien de suivi à un proche.
- **Double interface Web/Mobile & Thème Sombre :** Composants dédiés Desktop (`PilTaskWeb.jsx`) et Mobile (`PilTaskMobile.jsx`) reposant sur un Design System unifié Jour/Nuit (`#FAF7F2` / `#111614` / `#1B4D3E`).

### Architecture & Choix techniques
- **Autonomie complète (Zéro API externe) :** L'ensemble des traitements, stocks et états de prise sont gérés localement côté client afin de garantir une réactivité instantanée, une disponibilité hors-ligne et la confidentialité des données de santé.
- **Architecture en îlots (Astro + React) :** Astro génère une structure légère et performante tout en hydratant uniquement les composants React interactifs (`useState`, `useMemo`).
- **Design System & Typographie :** Intégration Tailwind CSS articulée autour d'une palette éditoriale apaisante, associant *Fraunces* (titres), *Plus Jakarta Sans* (interface) et *JetBrains Mono* (horaires et dosages).

### Installation & Lancement

```bash
git clone https://github.com/AD-0224/piltask.git
cd piltask
npm install
npm run dev
```

Le serveur local est accessible à l'adresse `http://localhost:4321`.

### Feuille de route
- [ ] Persistance locale via `localStorage` / `IndexedDB` avec export/import de sauvegarde JSON
- [ ] Unification des vues Desktop et Mobile au sein d'un conteneur responsive adaptatif
- [ ] Support PWA (Manifest + Service Worker) pour une installation native sur mobile

### Licence
Distribué sous licence MIT.