// 1. Empreinte SHA-256 du mot de passe (Web Crypto API native du navigateur)
export async function hashPasswordSHA256(secret) {
  const encoder = new TextEncoder();
  const data = encoder.encode('PAPERLESS_AUTH_2026_' + secret);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// 2. Calcul du nombre de jours restants avant expiration
export function getDaysRemaining(expiryDateStr) {
  if (!expiryDateStr) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDateStr);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
}

// 3. Formatage lisible en français (JJ/MM/AAAA)
export function formatDateFR(dateStr) {
  if (!dateStr) return 'Permanent';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// 4. Génération et téléchargement d'un rappel calendrier (.ics)
export function downloadICSFile(doc) {
  const expDate = doc.expiryDate ? doc.expiryDate.replace(/-/g, '') : '20270101';
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PAPERLESS//Assistant Administratif//FR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:paperless-${doc.id}@paperless.fr`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${expDate}`,
    `SUMMARY:Échéance : ${doc.title} (${doc.issuer})`,
    `DESCRIPTION:Rappel PAPERLESS — Le document "${doc.title}" (${doc.issuer}) arrive à échéance.`,
    'BEGIN:VALARM',
    'TRIGGER:-P15D',
    'ACTION:DISPLAY',
    `DESCRIPTION:Renouvellement prioritaire : ${doc.title}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `echeance-${doc.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 5. Stockage local IndexedDB (persistance des documents dans le navigateur)
const DB_NAME = 'PaperlessLocalDB_v2';
const STORE_NAME = 'documents';

export const dbService = {
  open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },
  async getAll() {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  },
  async put(doc) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).put(doc);
      req.onsuccess = () => resolve(doc);
      req.onerror = () => reject(req.error);
    });
  },
  async delete(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  },
  async clearAndBulkPut(docs) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      docs.forEach((d) => store.put(d));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },
};

// 6. Jeu de documents initial (dates calculées par rapport à aujourd'hui)
export function buildInitialDocuments() {
  const addDays = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };
  return [
    {
      id: 'doc-1',
      title: 'Contrôle Technique Véhicule',
      category: 'Véhicule',
      issuer: 'Dekra Automotive',
      siret: '38291045200018',
      issueDate: addDays(-742),
      expiryDate: addDays(-12),
      favorite: false,
      reference: 'CT-2024-889412',
      summary: 'Procès-verbal de contrôle technique périodique — Véhicule particulier.',
    },
    {
      id: 'doc-2',
      title: 'Passeport Biométrique',
      category: 'Identité',
      issuer: 'Mairie de Courbevoie / ANTS',
      siret: '21920026800015',
      issueDate: addDays(-3632),
      expiryDate: addDays(18),
      favorite: true,
      reference: '24FR89102A',
      summary: 'Titre officiel d’identité et de voyage biométrique — République Française.',
    },
    {
      id: 'doc-3',
      title: 'Facture Électricité & Domicile',
      category: 'Logement',
      issuer: 'EDF Particuliers',
      siret: '55208131766522',
      issueDate: addDays(-20),
      expiryDate: addDays(345),
      favorite: true,
      reference: 'FAC-EDF-994012',
      summary: 'Justificatif de domicile officiel — Contrat Électricité Résidentiel.',
    },
    {
      id: 'doc-4',
      title: 'Avis d’Imposition sur le Revenu',
      category: 'Banque & Impôts',
      issuer: 'Direction Générale des Finances Publiques (DGFIP)',
      siret: '13000495500013',
      issueDate: addDays(-115),
      expiryDate: addDays(250),
      favorite: false,
      reference: '26-92-4410293',
      summary: 'Avis d’impôt établi au titre des revenus — Revenu fiscal de référence certifié.',
    },
    {
      id: 'doc-5',
      title: 'Attestation de Droits Assurance Maladie',
      category: 'Santé & Social',
      issuer: 'CPAM des Hauts-de-Seine',
      siret: '77567231800012',
      issueDate: addDays(-45),
      expiryDate: addDays(320),
      favorite: false,
      reference: 'NIR-1-94-05-92-026',
      summary: 'Attestation officielle ouvrant droit aux prestations en nature de l’Assurance Maladie.',
    },
    {
      id: 'doc-6',
      title: 'Certificat d’Immatriculation (Carte Grise)',
      category: 'Véhicule',
      issuer: 'Agence Nationale des Titres Sécurisés (ANTS)',
      siret: '13000321300011',
      issueDate: addDays(-900),
      expiryDate: addDays(1800),
      favorite: false,
      reference: 'GH-412-TR',
      summary: 'Certificat d’immatriculation européen — Véhicule particulier.',
    },
  ];
}

// 7. Profils utilisateurs et démarches associées
export const PROFILES_META = {
  actif: { label: 'Actif(ve)', desc: 'Salarié, cadre, logement, impôts & famille' },
  etudiant: { label: 'Étudiant(e)', desc: 'Dossier CROUS, APL, stages & mobilité' },
  retraite: { label: 'Retraité(e)', desc: 'Pensions, santé, patrimoine & simplification' },
  prive: { label: 'Secteur Privé', desc: 'Indépendant, URSSAF, justificatifs pro' },
};

export const PROCEDURES_BY_PROFILE = {
  actif: [
    {
      id: 'proc-passeport',
      title: 'Renouvellement Passeport Biométrique',
      agency: 'Mairie / ANTS',
      delay: '3 à 5 semaines',
      description: 'Constitution du dossier complet de renouvellement avant expiration du titre actuel.',
      requiredCategories: ['Identité', 'Logement', 'Banque & Impôts'],
      steps: [
        'Vérifier la validité du justificatif de domicile de moins d’un an',
        'Effectuer la pré-demande en ligne sur ants.gouv.fr',
        'Présenter les pièces en mairie via le Mode Guichet haute lisibilité',
      ],
    },
    {
      id: 'proc-ct',
      title: 'Mise en conformité Contrôle Technique',
      agency: 'Centre Agréé / ANTS',
      delay: 'Immédiat',
      description: 'Renouvellement périodique obligatoire pour éviter l’immobilisation du véhicule.',
      requiredCategories: ['Véhicule', 'Identité'],
      steps: [
        'Prendre rendez-vous dans un centre agréé avec le certificat d’immatriculation',
        'Archiver le nouveau procès-verbal dans PAPERLESS pour mettre à jour l’échéance',
      ],
    },
  ],
  etudiant: [
    {
      id: 'proc-crous',
      title: 'Dossier Social Étudiant (Bourse & Logement CROUS)',
      agency: 'CNOUS / CROUS',
      delay: '2 à 4 semaines',
      description: 'Vérification des pièces nécessaires à l’attribution d’une bourse sur critères sociaux.',
      requiredCategories: ['Identité', 'Banque & Impôts', 'Logement'],
      steps: [
        'Joindre l’avis d’imposition de référence du foyer',
        'Fournir la pièce d’identité en cours de validité',
        'Transmettre un justificatif de domicile ou attestation d’hébergement',
      ],
    },
    {
      id: 'proc-apl',
      title: 'Aide Personnalisée au Logement (APL)',
      agency: 'CAF',
      delay: '3 semaines',
      description: 'Ouverture des droits APL dès l’entrée dans le logement.',
      requiredCategories: ['Identité', 'Logement', 'Santé & Social'],
      steps: [
        'Vérifier l’attestation de droits Assurance Maladie',
        'Préparer la facture d’énergie ou le bail signé',
      ],
    },
  ],
  retraite: [
    {
      id: 'proc-retraite',
      title: 'Demande unique de retraite & réversion',
      agency: 'Assurance Retraite / Agirc-Arrco',
      delay: '4 mois',
      description: 'Centralisation des justificatifs d’identité, fiscaux et sociaux.',
      requiredCategories: ['Identité', 'Banque & Impôts', 'Santé & Social'],
      steps: [
        'Vérifier le dernier avis d’imposition sur le revenu',
        'Contrôler la validité de la pièce d’identité',
        'Exporter le dossier filigrané sécurisé',
      ],
    },
  ],
  prive: [
    {
      id: 'proc-micro',
      title: 'Immatriculation & Conformité Indépendant',
      agency: 'INPI / URSSAF',
      delay: '7 à 15 jours',
      description: 'Préparation des justificatifs personnels certifiés pour le Guichet Unique.',
      requiredCategories: ['Identité', 'Logement', 'Banque & Impôts'],
      steps: [
        'Vérifier la validité du passeport ou de la CNI',
        'Fournir un justificatif de domicile récent',
      ],
    },
  ],
};