import React, { useState, useEffect, useMemo } from 'react';
import {
  FileCheck2,
  PlusCircle,
  Search,
  Lock,
  Shield,
  CalendarPlus,
  Building2,
  Landmark,
  LayoutGrid,
  FolderLock,
  AlertCircle,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
} from 'lucide-react';
import {
  searchOfficialCompanies,
  searchAddressBAN,
  getCadastreParcelle,
  getPublicEstablishments,
} from '../services/apiClient.js';

const INITIAL_DOCS = [
  {
    id: 'doc-1',
    title: 'Contrôle Technique Véhicule',
    category: 'Véhicule',
    issuer: 'Dekra Automotive',
    siret: '38291045200018',
    expiryDate: '2026-11-18',
  },
  {
    id: 'doc-2',
    title: 'Passeport Biométrique',
    category: 'Identité',
    issuer: 'Mairie de Courbevoie / ANTS',
    siret: '21920026800015',
    expiryDate: '2026-12-19',
  },
  {
    id: 'doc-3',
    title: 'Facture Électricité & Domicile',
    category: 'Logement',
    issuer: 'EDF Particuliers',
    siret: '55208131766522',
    expiryDate: '2027-11-10',
  },
  {
    id: 'doc-4',
    title: "Avis d'Imposition sur le Revenu",
    category: 'Banque & Impôts',
    issuer: 'Direction Générale des Finances Publiques',
    siret: '13000495500013',
    expiryDate: '2027-08-01',
  },
];

function getDaysRemaining(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(dateStr);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
}

export default function PaperlessApp() {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // État des documents (persistance localStorage)
  const [documents, setDocuments] = useState(() => {
    if (typeof window === 'undefined') return INITIAL_DOCS;
    const saved = localStorage.getItem('paperless_docs_v1');
    return saved ? JSON.parse(saved) : INITIAL_DOCS;
  });

  useEffect(() => {
    localStorage.setItem('paperless_docs_v1', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // États pour l'appel API Recherche Entreprises (Axios)
  const [companyQuery, setCompanyQuery] = useState('');
  const [companyResults, setCompanyResults] = useState([]);
  const [loadingApi, setLoadingApi] = useState(false);
  const [apiError, setApiError] = useState('');

  // États pour l'appel API Guichets Publics (BAN + Établissements publics)
  const [cityQuery, setCityQuery] = useState('92400 Courbevoie');
  const [publicOffices, setPublicOffices] = useState([]);
  const [loadingOffices, setLoadingOffices] = useState(false);
  const [officesError, setOfficesError] = useState('');

  // Formulaire ajout rapide
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Identité');
  const [newIssuer, setNewIssuer] = useState('');
  const [newSiret, setNewSiret] = useState('');
  const [newExpiry, setNewExpiry] = useState('2027-06-01');

  const stats = useMemo(() => {
    let valid = 0;
    let soon = 0;
    let expired = 0;
    documents.forEach((d) => {
      const days = getDaysRemaining(d.expiryDate);
      if (days < 0) expired++;
      else if (days <= 30) soon++;
      else valid++;
    });
    return { total: documents.length, valid, soon, expired };
  }, [documents]);

  // Appel API 1 : Recherche Entreprises (Axios)
  const handleSearchCompany = async (value) => {
    setNewIssuer(value);
    setCompanyQuery(value);
    if (value.trim().length < 3) {
      setCompanyResults([]);
      return;
    }
    setLoadingApi(true);
    setApiError('');
    try {
      const results = await searchOfficialCompanies(value);
      setCompanyResults(results);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoadingApi(false);
    }
  };

  // Appel API 2 : Guichets publics via BAN + Établissements publics (Axios)
  const handleSearchOffices = async (e) => {
    if (e) e.preventDefault();
    setLoadingOffices(true);
    setOfficesError('');
    try {
      const feature = await searchAddressBAN(cityQuery);
      if (!feature) {
        setOfficesError('Aucune commune trouvée pour cette saisie.');
        setPublicOffices([]);
        return;
      }
      const citycode = feature.properties.citycode;
      const offices = await getPublicEstablishments(citycode);
      setPublicOffices(offices.slice(0, 6));
      if (offices.length === 0) {
        setOfficesError('Aucun établissement public répertorié pour ce code INSEE.');
      }
    } catch (err) {
      setOfficesError(err.message);
    } finally {
      setLoadingOffices(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'directory' && publicOffices.length === 0) {
      handleSearchOffices();
    }
  }, [activeTab]);

  const handleAddDoc = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newIssuer.trim()) return;
    const created = {
      id: 'doc-' + Date.now(),
      title: newTitle.trim(),
      category: newCategory,
      issuer: newIssuer.trim(),
      siret: newSiret.trim() || 'Non renseigné',
      expiryDate: newExpiry,
    };
    setDocuments((prev) => [created, ...prev]);
    setNewTitle('');
    setNewIssuer('');
    setNewSiret('');
    setCompanyResults([]);
    setActiveTab('vault');
  };

  const filteredDocs = documents.filter(
    (d) =>
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.issuer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.siret.includes(searchQuery)
  );

  const navItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutGrid },
    { id: 'vault', label: 'Coffre-fort', icon: FolderLock },
    { id: 'add', label: 'Archiver (API SIRET)', icon: PlusCircle },
    { id: 'directory', label: 'Guichets publics', icon: Building2 },
  ];

  return (
    <div className="min-h-screen flex bg-[#FAF6F0] dark:bg-[#161211] paper-dots text-[#231A18] dark:text-[#FAF6F0]">
      {/* Barre latérale rétractable */}
      <aside
        className={`bg-[#1E1716] text-[#FAF6F0] flex flex-col justify-between py-4 shrink-0 sticky top-0 h-screen transition-all duration-300 ${
          sidebarExpanded ? 'w-56 px-3.5' : 'w-16 items-center'
        }`}
      >
        <div className={`flex flex-col gap-3 w-full ${sidebarExpanded ? '' : 'items-center'}`}>
          <div className={`flex items-center ${sidebarExpanded ? 'justify-between px-1' : 'flex-col gap-2'}`}>
            <button onClick={() => setActiveTab('dashboard')} className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#9E4F46] text-white flex items-center justify-center">
                <FileCheck2 size={18} />
              </div>
              {sidebarExpanded && <span className="text-sm font-semibold">Paperless</span>}
            </button>
            <button
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              aria-label="Basculer le menu"
              className="w-8 h-8 rounded-lg text-white/60 hover:text-white hover:bg-white/10 flex items-center justify-center"
            >
              {sidebarExpanded ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
            </button>
          </div>
        </div>

        <nav className={`flex flex-col gap-2 my-auto w-full ${sidebarExpanded ? '' : 'items-center'}`}>
          {navItems.map((item) => {
            const IconComp = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`h-10 rounded-xl flex items-center transition ${
                  sidebarExpanded ? 'w-full px-3 gap-3 justify-start' : 'w-10 justify-center'
                } ${active ? 'bg-[#6E3933] text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
              >
                <IconComp size={18} />
                {sidebarExpanded && <span className="text-xs font-medium">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="text-[11px] font-mono text-white/40 text-center">
          {sidebarExpanded ? 'PAPERLESS v1.0' : 'v1'}
        </div>
      </aside>

      {/* Zone principale */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Barre supérieure avec recherche centrée */}
        <header className="sticky top-0 z-20 bg-[#FAF6F0]/90 dark:bg-[#161211]/90 backdrop-blur-md border-b border-[#E6DFD5] dark:border-[#362E2B] px-5 sm:px-9 py-3 grid grid-cols-1 md:grid-cols-[1fr_minmax(300px,460px)_1fr] items-center gap-3">
          <div className="hidden md:block" />
          <div className="relative w-full">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7E7A]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'vault' && e.target.value.trim()) setActiveTab('vault');
              }}
              placeholder="Rechercher un document, organisme ou SIRET..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-white dark:bg-[#1F1A18] border border-[#E6DFD5] dark:border-[#362E2B] text-xs focus:outline-none focus:border-[#5E2C27]"
            />
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="px-3 py-1.5 rounded-full bg-white dark:bg-[#1F1A18] border border-[#E6DFD5] dark:border-[#362E2B] text-xs font-semibold flex items-center gap-1.5"
            >
              {darkMode ? <Sun size={13} /> : <Moon size={13} />}
              <span>{darkMode ? 'Clair' : 'Sombre'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-9 py-8 space-y-8">
          {/* VUE DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 border-b border-[#E6DFD5] dark:border-[#362E2B] pb-8">
                <div className="space-y-4 max-w-xl">
                  <h1 className="text-3xl font-semibold tracking-tight leading-tight">
                    Attention Alex Martin, vous avez{' '}
                    <span className="text-[#5E2C27]">{stats.expired} document expiré</span> à renouveler en priorité.
                  </h1>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => setActiveTab('add')}
                      className="px-4 py-2.5 rounded-full bg-[#5E2C27] text-white text-xs font-semibold flex items-center gap-2"
                    >
                      <PlusCircle size={15} /> Archiver un document
                    </button>
                    <button
                      onClick={() => setActiveTab('directory')}
                      className="px-4 py-2.5 rounded-full bg-white dark:bg-[#1F1A18] border border-[#E6DFD5] dark:border-[#362E2B] text-xs font-semibold"
                    >
                      Trouver un guichet public
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-10 gap-y-4 shrink-0">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">Total archivé</div>
                    <div className="font-mono text-2xl font-semibold">{stats.total}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">Conformes</div>
                    <div className="font-mono text-2xl font-semibold text-[#5E6B47]">{stats.valid}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">Sous 30j</div>
                    <div className="font-mono text-2xl font-semibold text-[#A95443]">{stats.soon}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">Expirés</div>
                    <div className="font-mono text-2xl font-semibold text-[#5E2C27]">{stats.expired}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-lg font-semibold">Pièces du coffre-fort ({documents.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {documents.map((doc) => {
                    const days = getDaysRemaining(doc.expiryDate);
                    const bar = days < 0 ? 'bg-[#5E2C27]' : days <= 30 ? 'bg-[#A95443]' : 'bg-[#5E6B47]';
                    return (
                      <div
                        key={doc.id}
                        className="bg-white dark:bg-[#1F1A18] p-5 rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className={`w-[3px] h-10 rounded-full shrink-0 ${bar}`} />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">{doc.title}</div>
                            <div className="text-xs text-[#6B5E5A] truncate">
                              {doc.issuer} • <span className="font-mono">SIRET {doc.siret}</span>
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-xs text-[#6B5E5A] shrink-0">
                          {days < 0 ? `Expiré (${Math.abs(days)}j)` : `Dans ${days}j`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* VUE COFFRE-FORT */}
          {activeTab === 'vault' && (
            <div className="space-y-4">
              <h1 className="text-2xl font-semibold">Coffre-fort Numérique ({filteredDocs.length})</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDocs.map((doc) => {
                  const days = getDaysRemaining(doc.expiryDate);
                  return (
                    <div key={doc.id} className="bg-white dark:bg-[#1F1A18] p-5 rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase text-[#8C7E7A]">{doc.category}</span>
                        <span className="font-mono text-xs text-[#6B5E5A]">Échéance : {doc.expiryDate}</span>
                      </div>
                      <div className="text-base font-semibold">{doc.title}</div>
                      <div className="text-xs text-[#6B5E5A]">
                        {doc.issuer} • <span className="font-mono">SIRET {doc.siret}</span>
                      </div>
                      <div className="font-mono text-xs pt-1 text-[#5E2C27]">
                        {days < 0 ? `Expiré depuis ${Math.abs(days)} jours` : `Valide (${days} jours restants)`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VUE AJOUTER AVEC API AXIOS (RECHERCHE ENTREPRISES) */}
          {activeTab === 'add' && (
            <div className="max-w-xl bg-white dark:bg-[#1F1A18] p-6 sm:p-8 rounded-3xl border border-[#E6DFD5] dark:border-[#362E2B] space-y-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                  API Externe Axios : recherche-entreprises.api.gouv.fr
                </span>
                <h1 className="text-2xl font-semibold mt-1">Archiver un justificatif certifié</h1>
              </div>

              <form onSubmit={handleAddDoc} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Titre du document *</label>
                  <input
                    required
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ex: Carte Nationale d'Identité"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] text-sm"
                  />
                </div>

                <div className="relative">
                  <label className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span>Organisme émetteur * (auto-complétion SIRET en direct)</span>
                    {loadingApi && <span className="font-mono text-[11px] text-[#5E2C27]">Chargement API...</span>}
                  </label>
                  <input
                    required
                    type="text"
                    value={newIssuer}
                    onChange={(e) => handleSearchCompany(e.target.value)}
                    placeholder="Tapez EDF, Mairie, URSSAF, Dekra..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] text-sm"
                  />
                  {apiError && <p className="text-xs text-[#7A352E] mt-1">{apiError}</p>}
                  {companyResults.length > 0 && (
                    <div className="mt-1.5 rounded-xl border border-[#E6DFD5] bg-white dark:bg-[#282220] divide-y divide-[#E6DFD5] shadow-md">
                      {companyResults.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setNewIssuer(item.nom_complet);
                            setNewSiret(item.siege?.siret || item.siren || '');
                            setCompanyResults([]);
                          }}
                          className="w-full text-left px-3.5 py-2 text-xs hover:bg-[#FAF6F0] flex items-center justify-between gap-2"
                        >
                          <span className="font-semibold truncate">{item.nom_complet}</span>
                          <span className="font-mono text-[11px] text-[#5E6B47] shrink-0">
                            SIRET {item.siege?.siret || item.siren}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">SIRET certifié</label>
                    <input
                      type="text"
                      value={newSiret}
                      onChange={(e) => setNewSiret(e.target.value)}
                      placeholder="14 chiffres"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Date d'échéance</label>
                    <input
                      type="date"
                      value={newExpiry}
                      onChange={(e) => setNewExpiry(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] font-mono text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#5E2C27] text-white text-xs font-semibold"
                >
                  Enregistrer dans le coffre-fort
                </button>
              </form>
            </div>
          )}

          {/* VUE GUICHETS PUBLICS (API BAN + ÉTABLISSEMENTS PUBLICS) */}
          {activeTab === 'directory' && (
            <div className="space-y-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                  API Externe Axios : data.geopf.fr + etablissements-publics.api.gouv.fr
                </span>
                <h1 className="text-2xl font-semibold mt-1">Guichets Publics de Proximité</h1>
              </div>

              <form onSubmit={handleSearchOffices} className="flex gap-3">
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="Code postal ou commune (ex: 75001 Paris)..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1F1A18] border border-[#E6DFD5] text-sm"
                />
                <button
                  type="submit"
                  disabled={loadingOffices}
                  className="px-5 py-2.5 rounded-xl bg-[#5E2C27] text-white text-xs font-semibold"
                >
                  {loadingOffices ? 'Chargement...' : 'Localiser'}
                </button>
              </form>

              {officesError && (
                <div className="p-4 rounded-xl bg-[#F5E8E7] text-[#7A352E] text-xs font-medium">
                  {officesError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {publicOffices.map((o, i) => (
                  <div key={i} className="bg-white dark:bg-[#1F1A18] p-5 rounded-2xl border border-[#E6DFD5] space-y-1.5">
                    <div className="font-semibold text-sm">{o.properties?.nom}</div>
                    <div className="text-xs text-[#6B5E5A]">
                      {o.properties?.adresses?.[0]?.lignes?.join(', ')}
                    </div>
                    <div className="font-mono text-xs text-[#5E2C27] pt-1">
                      {o.properties?.telephone || 'Accueil guichet'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
