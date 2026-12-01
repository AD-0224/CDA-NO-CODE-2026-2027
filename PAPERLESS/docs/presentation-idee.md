# PAPERLESS - Présentation

De nos jours, tous nos papiers sont éparpillés dans les fonds de tiroirs, en photos sur téléphone ou dans des dossiers d'ordinateur. Mais comment pouvons-nous garder un œil dessus ? Lorsque l'on commence des démarches administratives, on perd un temps précieux dans l'élaboration du dossier, et SURPRISE : le document cherché est arrivé à échéance.

La solution est de centraliser le tout et de passer d'un stockage passif à un stockage actif, en gardant le contrôle sur ses démarches. L'application est tout public : que vous soyez étudiant(e), actif(ve), retraité(e) ou du secteur privé, elle s'adapte à vos besoins et à vos profils.

Ce projet est exclusivement frontend (périmètre réaliste calibré pour 5 jours sans serveur backend ni base de données distante), avec les fonctionnalités suivantes :
- **Interface & Animations :** React, Tailwind CSS et GSAP.

- **Stockage local :** IndexedDB (fichiers PDF/images) et LocalStorage (préférences), avec export/import de sauvegarde `.json`, alerte d'échéance (calendrier `.ics`) et protection par filigrane.

- **Accessibilité renforcée :** Mode Sourds & Malentendants (LSF / contacts écrits), mode Guichet plein écran et lecture vocale au survol.

- **APIs externes, Sandboxes & Web APIs natives (sans clé secrète) :**
  - `recherche-entreprises.api.gouv.fr` : recherche d'entreprises et certification officielle des organismes émetteurs (nom complet et SIRET),
  - `data.geopf.fr/geocodage/search` (Géoplateforme BAN/IGN) : géocodage et normalisation des communes et adresses postales,
  - `etablissements-publics.api.gouv.fr` : localisation et coordonnées des mairies et centres des finances publiques,
  - `apicarto.ign.fr/api/cadastre/parcelle` : identification des parcelles cadastrales (section, numéro, surface) et estimation de la taxe foncière,
  - Sandbox Open Banking (Enable Banking) : simulation des flux bancaires DSP2 et rapprochement automatique des charges et impôts,
  - Web Crypto API (`SHA-256`) & Web Speech API : chiffrement local du code PIN du coffre-fort et synthèse vocale au survol de la souris.

  ---

# PAPERLESS - Presentation

Nowadays, all our personal documents are scattered at the bottom of drawers, saved as photos on our phones, or buried in computer folders. But how can we keep track of everything? Whenever we start an administrative process, we waste valuable time putting together our application—and SURPRISE: the document we've been looking for has expired.

The solution is to centralize everything and move from passive storage to active management, while keeping full control over your administrative procedures. The application is designed for everyone: whether you are a student, a working professional, a retiree, or a private-sector employee, it adapts to your needs and profiles.

This project is exclusively frontend-based (a realistic scope calibrated for 5 days, with no backend server or remote database), featuring the following capabilities:
- **Interface & Animations:** React, Tailwind CSS, and GSAP.

- **Local Storage:** IndexedDB (PDF/image files) and LocalStorage (preferences), including `.json` backup export/import, expiration alerts (`.ics` calendar files), and watermark protection.

- **Enhanced Accessibility:** Deaf and Hard of Hearing Mode (French Sign Language – LSF / written contacts), full-screen Service Desk Mode, and text-to-speech on hover.

- **External APIs, Sandboxes & Native Web APIs (no secret keys required):**
  - `recherche-entreprises.api.gouv.fr`: business search and official verification of issuing organizations (full legal name and SIRET number),
  - `data.geopf.fr/geocodage/search` (BAN/IGN Geoplatform): geocoding and standardization of municipalities and postal addresses,
  - `etablissements-publics.api.gouv.fr`: location and contact details of town halls and public finance centers,
  - `apicarto.ign.fr/api/cadastre/parcelle`: cadastral parcel identification (section, plot number, surface area) and property tax estimation,
  - Open Banking Sandbox (Enable Banking): simulation of PSD2 banking flows and automatic matching of expenses and tax payments,
  - Web Crypto API (`SHA-256`) & Web Speech API: local encryption of the secure vault PIN and text-to-speech synthesis triggered by mouse hover.

---
  