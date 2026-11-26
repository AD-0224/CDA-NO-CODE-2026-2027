# CDA — Concepteur Développeur d'Applications (2026–2027)

## English

### Overview

A collection of interactive, responsive web and mobile-first applications designed, prototyped, and built as part of my **CDA (Concepteur Développeur d'Applications)** training (2026–2027).

This repository showcases my end-to-end product workflow: from Kanban project planning and paper wireframing to Figma UI/UX Design Systems and modern front-end development using **Astro, React, and Tailwind CSS** without heavy reliance on external APIs.

### Skills & Concepts Covered

* **Product & Agile Planning:** Kanban workflow (Trello), functional specifications, user journeys
* **UI/UX Design & Wireframing:** Paper wireframes, high-fidelity interactive prototypes in Figma, Design Systems (color tokens, typography scales, Light/Dark modes)
* **Front-End Architecture:** Astro (island architecture), React (functional components, state management via `useState` & `useMemo`), responsive mobile-first layouts
* **Modern Styling:** Tailwind CSS, Editorial & HealthTech UI, custom SVG iconography, Dark/Light theme switching
* **Client-Side Data & Autonomy:** Local state & browser persistence, self-contained datasets (zero external API dependency), PDF print/export workflows
* **Version Control:** Git workflow, atomic conventional commits, GitHub repository documentation

### Main Projects

#### 1. PilTask — Medication & Health Schedule Tracker

*“Ne soyez plus perdu dans votre traitement, profitez de votre tranquillité d'esprit programmée.”*

An interactive, reassuring health-tech web and mobile application designed to help patients track daily medication schedules, meal timings, and prescription renewals.

* **Features:**
  * **24-Hour Interactive Timeline:** Chronological medication schedule with meal-timing badges (*À jeun*, *Pendant le repas*, *Au coucher*) and real-time progress bar
  * **Smart Missed-Dose Alerts:** Contextual warning banner for overdue intakes with one-click validation
  * **Treatment Lifecycle Tracking:** 3-tab status manager (*À arrêter*, *Bientôt*, *Passés*) displaying remaining pill stock (`JetBrains Mono`)
  * **Prescription & Caregiver Mode:** Full prescription modal with one-click PDF export and caregiver sharing link
  * **Adaptive UI:** Dedicated Desktop (`PilTaskWeb.jsx`) and Mobile (`PilTaskMobile.jsx`) interfaces with an integrated Day/Night theme toggle
* **Tech & Concepts:** Astro, React (`useState`, `useMemo`), Tailwind CSS, Figma Design System, Trello Kanban

### How to Run

Clone the repository and start the Astro development server locally:

```bash
git clone https://github.com/TON-PSEUDO/CDA-2026-2027.git
cd CDA-2026-2027/piltask
npm install
npm run dev
```

### Development Environment

* **Design & Planning:** Figma (Wireframes & Design System) & Trello (Kanban)
* **Front-End Stack:** Astro / React / Tailwind CSS / Lucide Icons
* **Languages:** JavaScript (ES6+), JSX, HTML5, CSS3
* **Tools:** Visual Studio Code, Git & GitHub

### Future Improvements

* Add `localStorage` persistence so custom treatments remain saved across page reloads
* Unify `PilTaskWeb` and `PilTaskMobile` into a single seamless responsive layout switcher
* Deploy live previews via GitHub Pages / Vercel and add additional CDA training projects to this repository

### License

MIT License — feel free to use, modify, and share.

---

## Français

### Présentation

Une collection d'applications web et mobiles interactives et responsives, conçues, maquetées et développées dans le cadre de ma formation **CDA (Concepteur Développeur d'Applications)** (2026–2027).

Ce dépôt illustre ma maîtrise complète du cycle de création d'une application : de la gestion de projet Kanban et des croquis wireframes jusqu'au Design System sur Figma et au développement front-end moderne avec **Astro, React et Tailwind CSS**, conçu pour fonctionner de manière autonome avec un minimum d'API externes.

### Compétences travaillées

* **Gestion de projet & Conception :** Plan d'action Kanban (Trello), analyse du cahier des charges, parcours utilisateurs
* **Design UI/UX & Wireframing :** Croquis papier, maquettes interactives haute fidélité sur Figma, Design System complet (palette de couleurs, typographies, mode Jour/Nuit)
* **Architecture Front-End :** Astro (architecture en îlots), React (composants fonctionnels, gestion d'état avec `useState` et `useMemo`), interfaces responsives Web & Mobile
* **Intégration & Style :** Tailwind CSS, identité visuelle éditoriale santé, logo vectoriel SVG sur mesure, bascule thème Clair/Sombre
* **Autonomie des données :** Gestion des données côté client sans dépendance aux API externes, export PDF natif
* **Versioning :** Bonnes pratiques Git, commits atomiques structurés et documentation GitHub

### Projets principaux

#### 1. PilTask — Suivi de Prise de Médicaments & Santé

*« Ne soyez plus perdu dans votre traitement, profitez de votre tranquillité d'esprit programmée. »*

Une application de suivi thérapeutique pensée pour apporter sérénité et clarté dans la prise quotidienne de médicaments.

* **Fonctionnalités :**
  * **Frise chronologique interactive sur 24h :** Visualisation des prises par heure avec repères de repas (*À jeun*, *Pendant le repas*, *Au coucher*) et jauge de progression journalière
  * **Bandeau de rappel d'oubli :** Alerte contextuelle en cas de retard permettant de valider la prise en un clic
  * **Suivi des traitements (3 onglets) :** Gestion des médicaments *À arrêter*, *Bientôt* et *Passés* avec compteur de stock restant en `JetBrains Mono`
  * **Ordonnance & Mode Aidant :** Modale complète d'ordonnance avec export PDF et partage rapide à un proche/aidant
  * **Double interface & Mode Nuit :** Déclinaison Web (`PilTaskWeb.jsx`) et Mobile (`PilTaskMobile.jsx`) avec toggle Mode Jour / Mode Nuit intégré
* **Technologies & Notions :** Astro, React (`useState`, `useMemo`), Tailwind CSS, Design System Figma, Kanban Trello

### Lancement des projets

Cloner le dépôt et lancer le serveur de développement local Astro :

```bash
git clone https://github.com/TON-PSEUDO/CDA-2026-2027.git
cd CDA-2026-2027/piltask
npm install
npm run dev
```

### Environnement de développement

* **Conception & Organisation :** Figma (Wireframes & Design System) et Trello (Kanban)
* **Stack Front-End :** Astro / React / Tailwind CSS / Lucide Icons
* **Langages :** JavaScript (ES6+), JSX, HTML5, CSS3
* **Outils :** Visual Studio Code, Git & GitHub

### Améliorations futures

* Ajouter une sauvegarde dans le `localStorage` pour conserver les nouveaux traitements après rechargement de la page
* Fusionner l'affichage Web et Mobile dans une détection responsive automatique
* Déployer une version en ligne (GitHub Pages / Vercel) et enrichir le dépôt avec les prochains projets de la formation CDA

### Licence

Projet sous licence MIT — libre à vous de l'utiliser, le modifier et le partager.