name: design-system-paperless
description: Impose la cohérence visuelle, typographique et l'accessibilité de PAPERLESS à partir du Design System.

# Règles d'Architecture UI & Design System — PAPERLESS

Avant toute création ou modification d'une page ou d'un composant React :
1. Consulter `docs/design-system/design-system.html` et réutiliser les variables de `docs/design-system/tokens.css`.
2. Fond principal `#FAF6F0`, cartes `#FFFFFF` avec bordure `1px solid #E6DFD5` et rayon `16px`, action primaire `#5E2C27`.
3. Statuts représentés par un liseré vertical de `3px` à gauche (`#5E6B47` valide, `#A95443` sous 30j, `#5E2C27` expiré).
4. Utiliser `Inter` pour tous les titres et libellés, et réserver `IBM Plex Mono` aux chiffres, SIRET, dates et délais.
5. Isoler tous les appels `axios` dans `src/services/apiClient.js` avec gestion `try / catch / finally`.
