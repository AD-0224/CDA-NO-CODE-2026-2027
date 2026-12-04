import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import gsap from 'gsap';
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
  FileText,
  Clock,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Bell,
  Accessibility,
  Volume2,
  EarOff,
  ALargeSmall,
  Contrast,
  Pause,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  ChevronUp,
  ChevronDown,
  PieChart,
  Maximize2,
  Star,
  Trash2,
  Download,
  Upload,
} from 'lucide-react';

import LoginCurtainScreen from './LoginCurtainScreen.jsx';
import ConformityDonut from './ConformityDonut.jsx';
import BankingTaxView from './Banking.jsx';
import PublicDirectoryView from './PublicGuichet.jsx';
import { AddDocumentModal, DocumentInspectorModal } from './DocumentCoffre.jsx';
import {
  dbService,
  buildInitialDocuments,
  getDaysRemaining,
  formatDateFR,
  downloadICSFile,
  PROFILES_META,
  PROCEDURES_BY_PROFILE,
} from '../utils/storageUtils.js';

export default function PaperlessApp() {
  // 1. Authentification & Menu latéral
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  // 2. Configuration utilisateur (persistée dans localStorage)
  const [userConfig, setUserConfig] = useState(() => {
    if (typeof window === 'undefined') {
      return { name: 'Aïda DAHDOUH', email: 'aida.dahdouh@paperless.fr', profile: 'actif' };
    }
    try {
      const saved = localStorage.getItem('paperless_cfg_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          name: (parsed.name || 'Aïda DAHDOUH').replace(/aida/gi, 'Aïda'),
        };
      }
      return { name: 'Aïda DAHDOUH', email: 'aida.dahdouh@paperless.fr', profile: 'actif' };
    } catch {
      return { name: 'Aïda DAHDOUH', email: 'aida.dahdouh@paperless.fr', profile: 'actif' };
    }
  });

  // 3. Thème & Accessibilité
  const [darkMode, setDarkMode] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('paperless_dark') === 'true' : false
  );
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [deafMode, setDeafMode] = useState(false);
  const [largeText, setLargeText] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('paperless_a11y_large') === 'true' : false
  );
  const [highContrast, setHighContrast] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('paperless_a11y_contrast') === 'true' : false
  );
  const [reduceMotion, setReduceMotion] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('paperless_a11y_motion') === 'true' : false
  );
  const [showA11yMenu, setShowA11yMenu] = useState(false);
  const [alertThresholdDays, setAlertThresholdDays] = useState(30);

  // 4. Navigation & Modales
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Toutes');
  const [showAddModal, setShowAddModal] = useState(false);
  const [inspectedDoc, setInspectedDoc] = useState(null);
  const [inspectMode, setInspectMode] = useState('watermark');
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showAnalysisPanel, setShowAnalysisPanel] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // 5. Liste des documents (stockés en local dans IndexedDB)
  const [documents, setDocuments] = useState([]);

  const searchInputRef = useRef(null);
  const a11yMenuRef = useRef(null);
  const mainViewRef = useRef(null);
  const cursorAuraRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  }, []);

  // Chargement initial des documents depuis IndexedDB
  useEffect(() => {
    (async () => {
      const all = await dbService.getAll();
      if (all.length === 0) {
        const seed = buildInitialDocuments();
        await dbService.clearAndBulkPut(seed);
        setDocuments(seed);
      } else {
        setDocuments(all);
      }
    })();
  }, []);

  // Halo doux qui suit la souris
  useEffect(() => {
    if (!cursorAuraRef.current) return;
    const xTo = gsap.quickTo(cursorAuraRef.current, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursorAuraRef.current, 'y', { duration: 0.45, ease: 'power3.out' });
    const onMove = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Application du mode sombre
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('paperless_dark', darkMode);
  }, [darkMode]);

  // Application des classes d'accessibilité sur <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('a11y-large-text', largeText);
    root.classList.toggle('a11y-contrast', highContrast);
    root.classList.toggle('a11y-reduce-motion', reduceMotion);
    gsap.globalTimeline.timeScale(reduceMotion ? 20 : 1);
    localStorage.setItem('paperless_a11y_large', largeText);
    localStorage.setItem('paperless_a11y_contrast', highContrast);
    localStorage.setItem('paperless_a11y_motion', reduceMotion);
  }, [largeText, highContrast, reduceMotion]);

  // Raccourci clavier Ctrl+K pour la recherche
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Fermeture du menu Accessibilité au clic extérieur ou Échap
  useEffect(() => {
    if (!showA11yMenu) return;
    const onDown = (e) => {
      if (a11yMenuRef.current && !a11yMenuRef.current.contains(e.target)) setShowA11yMenu(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setShowA11yMenu(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onEsc);
    };
  }, [showA11yMenu]);

  // Lecture vocale au survol (Web Speech API)
  useEffect(() => {
    if (!ttsEnabled || !('speechSynthesis' in window)) return;
    let timer = null;
    let lastText = '';
    let currentEl = null;

    const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();

    const findText = (start) => {
      let el = start;
      for (let i = 0; el && el !== document.body && i < 8; i++, el = el.parentElement) {
        const attr =
          el.getAttribute('data-speak') ||
          el.getAttribute('aria-label') ||
          el.getAttribute('title');
        if (attr) return { el, text: clean(attr) };
        if (el.matches('input, select')) {
          return { el, text: clean(el.getAttribute('placeholder') || 'Champ de saisie') };
        }
        const txt = clean(el.innerText);
        if (txt && txt.length <= 220) return { el, text: txt };
      }
      return null;
    };

    const speak = (found) => {
      if (!found) return;
      if (currentEl !== found.el) {
        currentEl?.classList.remove('tts-current');
        currentEl = found.el;
        currentEl?.classList.add('tts-current');
      }
      if (found.text === lastText) return;
      lastText = found.text;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(found.text);
      utterance.lang = 'fr-FR';
      utterance.rate = 1.04;
      window.speechSynthesis.speak(utterance);
    };

    const onMove = (e) => {
      if (!(e.target instanceof Element) || e.target.closest('.cursor-aura')) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const under = document.elementFromPoint(e.clientX, e.clientY) || e.target;
        speak(findText(under));
      }, 120);
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointermove', onMove);
      currentEl?.classList.remove('tts-current');
      window.speechSynthesis.cancel();
    };
  }, [ttsEnabled]);

  // Animation douce à chaque changement d'onglet
  useEffect(() => {
    if (!isAuthenticated || !mainViewRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.stagger-panel',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }
      );
    }, mainViewRef);
    return () => ctx.revert();
  }, [activeTab, isAuthenticated]);

  const updateUserConfig = (cfg) => {
    const fixedCfg = {
      ...cfg,
      name: (cfg.name || 'Aïda DAHDOUH').replace(/aida/gi, 'Aïda'),
    };
    setUserConfig(fixedCfg);
    localStorage.setItem('paperless_cfg_v2', JSON.stringify(fixedCfg));
  };

  const toggleTts = () => {
    const next = !ttsEnabled;
    setTtsEnabled(next);
    if (next && 'speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance('Lecture vocale au survol activée.');
      u.lang = 'fr-FR';
      window.speechSynthesis.speak(u);
    }
  };

  // Calcul des statistiques de conformité
  const stats = useMemo(() => {
    let valid = 0;
    let soon = 0;
    let expired = 0;
    const priorityList = [];

    documents.forEach((doc) => {
      const days = getDaysRemaining(doc.expiryDate);
      if (days < 0) {
        expired++;
        priorityList.push({ ...doc, days });
      } else if (days <= alertThresholdDays) {
        soon++;
        priorityList.push({ ...doc, days });
      } else {
        valid++;
      }
    });

    priorityList.sort((a, b) => a.days - b.days);
    const total = documents.length;
    const validPct = total > 0 ? Math.round((valid / total) * 100) : 0;
    const soonPct = total > 0 ? Math.round((soon / total) * 100) : 0;
    const expiredPct = total > 0 ? Math.round((expired / total) * 100) : 0;

    return { total, valid, soon, expired, validPct, soonPct, expiredPct, priorityList };
  }, [documents, alertThresholdDays]);

  // Filtrage recherche + catégorie
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const catOk = categoryFilter === 'Toutes' || doc.category === categoryFilter;
      const q = searchQuery.toLowerCase().trim();
      const qOk =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.issuer.toLowerCase().includes(q) ||
        (doc.siret && doc.siret.includes(q)) ||
        doc.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [documents, categoryFilter, searchQuery]);

  // Actions CRUD IndexedDB
  const handleAddDocument = async (newDoc) => {
    await dbService.put(newDoc);
    setDocuments((prev) => [newDoc, ...prev]);
    showToast(`"${newDoc.title}" archivé dans IndexedDB.`);
  };

  const toggleFavorite = async (doc) => {
    const updated = { ...doc, favorite: !doc.favorite };
    await dbService.put(updated);
    setDocuments((prev) => prev.map((d) => (d.id === doc.id ? updated : d)));
  };

  const handleDeleteDocument = async (id) => {
    await dbService.delete(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    showToast('Pièce retirée du coffre-fort.');
  };

  // Export / Import JSON
  const handleExportJSON = () => {
    const payload = { app: 'PAPERLESS', exportedAt: new Date().toISOString(), userConfig, documents };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `paperless-sauvegarde-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Sauvegarde .json exportée.');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (Array.isArray(parsed.documents)) {
          await dbService.clearAndBulkPut(parsed.documents);
          setDocuments(parsed.documents);
          if (parsed.userConfig) updateUserConfig(parsed.userConfig);
          showToast(`${parsed.documents.length} pièces restaurées.`);
        } else {
          showToast('Fichier JSON invalide.');
        }
      } catch {
        showToast('Fichier JSON invalide.');
      }
    };
    reader.readAsText(file);
  };

  const userInitials = userConfig.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const sidebarLinks = [
    { id: 'dashboard', icon: LayoutGrid, label: 'Tableau de bord' },
    { id: 'vault', icon: FolderLock, label: 'Coffre-fort' },
    { id: 'procedures', icon: FileText, label: 'Démarches' },
    { id: 'banking', icon: Landmark, label: 'Banque & Fiscalité' },
    { id: 'directory', icon: Building2, label: 'Guichets publics' },
    { id: 'calendar', icon: Clock, label: 'Échéancier' },
    { id: 'settings', icon: Settings, label: 'Paramètres' },
  ];

  return (
    <div className="min-h-screen flex bg-[#F4EDE1] dark:bg-[#130E0D] text-[#231A18] dark:text-[#FAF6F0] relative transition-colors duration-300">
      {/* FOND ÉDITORIAL STATIQUE (PAPIER LIN / EXPRESSO, TERRACOTTA, BORDEAUX & VERT OLIVE) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className="absolute -top-24 -right-24 w-[760px] h-[600px] rounded-full blur-[85px] transition-colors duration-500"
          style={{
            background: darkMode
              ? 'radial-gradient(circle at 40% 40%, rgba(164, 72, 58, 0.65) 0%, rgba(132, 47, 48, 0.40) 50%, transparent 80%)'
              : 'radial-gradient(circle at 40% 40%, rgba(164, 72, 58, 0.50) 0%, rgba(132, 47, 48, 0.28) 50%, transparent 80%)',
          }}
        />
        <div
          className="absolute -bottom-24 -left-20 w-[780px] h-[620px] rounded-full blur-[90px] transition-colors duration-500"
          style={{
            background: darkMode
              ? 'radial-gradient(circle at 55% 55%, rgba(101, 107, 75, 0.60) 0%, rgba(101, 107, 75, 0.28) 52%, transparent 82%)'
              : 'radial-gradient(circle at 55% 55%, rgba(101, 107, 75, 0.48) 0%, rgba(141, 148, 109, 0.26) 52%, transparent 82%)',
          }}
        />
        <div
          className="absolute top-1/4 left-1/4 w-[620px] h-[480px] rounded-full blur-[95px] transition-colors duration-500"
          style={{
            background: darkMode
              ? 'radial-gradient(circle, rgba(132, 47, 48, 0.42) 0%, transparent 75%)'
              : 'radial-gradient(circle, rgba(196, 134, 114, 0.38) 0%, transparent 75%)',
          }}
        />
      </div>

      <div ref={cursorAuraRef} className="cursor-aura hidden md:block" />

      {!isAuthenticated && (
        <LoginCurtainScreen
          userConfig={userConfig}
          onAuthenticated={() => setIsAuthenticated(true)}
          onUpdateConfig={updateUserConfig}
        />
      )}

      {/* BARRE LATÉRALE RÉTRACTABLE (VERRE DÉPOLI PAPIER LIN EN CLAIR / EXPRESSO EN SOMBRE) */}
      <aside
        className={`bg-[#FAF6F0]/75 dark:bg-[#161211]/85 backdrop-blur-xl border-r border-[#E6DFD5]/80 dark:border-[#362E2B] text-[#231A18] dark:text-[#FAF6F0] flex flex-col justify-between py-4 shrink-0 sticky top-0 h-screen z-30 transition-all duration-300 ${
          sidebarExpanded ? 'w-56 px-3.5' : 'w-16 sm:w-[68px] items-center'
        }`}
      >
        <div className={`flex flex-col gap-3 w-full ${sidebarExpanded ? '' : 'items-center'}`}>
          <div className={`flex items-center ${sidebarExpanded ? 'justify-between px-1' : 'flex-col gap-2'}`}>
            <button type="button" onClick={() => setActiveTab('dashboard')} className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#842F30] hover:bg-[#6E2526] text-white flex items-center justify-center shrink-0 transition shadow-sm">
                <FileCheck2 size={17} />
              </div>
              {sidebarExpanded && <span className="text-sm font-semibold">Paperless</span>}
            </button>

            <button
              type="button"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              title={sidebarExpanded ? 'Réduire le menu' : 'Déployer le menu'}
              className="w-8 h-8 rounded-lg text-[#6B5E5A] dark:text-[#FAF6F0]/55 hover:text-[#231A18] dark:hover:text-white hover:bg-[#EAE2D6]/70 dark:hover:bg-white/10 flex items-center justify-center transition"
            >
              {sidebarExpanded ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            title="Archiver un document"
            className={`h-9 rounded-xl bg-[#842F30]/12 dark:bg-[#7D423B]/70 hover:bg-[#842F30]/20 dark:hover:bg-[#7D423B] text-[#842F30] dark:text-[#F5D6D2] border border-[#842F30]/20 dark:border-transparent flex items-center transition ${
              sidebarExpanded ? 'w-full px-3 gap-2.5 justify-start' : 'w-9 justify-center'
            }`}
          >
            <PlusCircle size={17} />
            {sidebarExpanded && <span className="text-xs font-semibold whitespace-nowrap">Archiver un document</span>}
          </button>
        </div>

        <nav className={`flex flex-col gap-1.5 my-auto w-full ${sidebarExpanded ? '' : 'items-center'}`}>
          {sidebarLinks.map((item) => {
            const IconComp = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-label={item.label}
                className={`h-10 rounded-xl flex items-center transition ${
                  sidebarExpanded ? 'w-full px-3 gap-3 justify-start' : 'w-10 justify-center'
                } ${
                  active
                    ? 'bg-[#842F30] text-white shadow-sm'
                    : 'text-[#6B5E5A] dark:text-[#FAF6F0]/55 hover:text-[#231A18] dark:hover:text-white hover:bg-[#EAE2D6]/60 dark:hover:bg-white/5'
                }`}
              >
                <IconComp size={18} />
                {sidebarExpanded && <span className="text-xs font-medium truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className={`flex flex-col gap-2.5 w-full ${sidebarExpanded ? '' : 'items-center'}`}>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            aria-label="Profil et paramètres"
            className={`flex items-center rounded-xl transition ${
              sidebarExpanded ? 'w-full px-2 py-1.5 gap-2.5 hover:bg-[#EAE2D6]/60 dark:hover:bg-white/5' : 'justify-center'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#842F30] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              {userInitials}
            </div>
            {sidebarExpanded && (
              <div className="min-w-0 text-left">
                <div className="text-xs font-semibold truncate">{userConfig.name}</div>
                <div className="text-[10px] text-[#6B5E5A] dark:text-[#FAF6F0]/50 truncate">
                  {PROFILES_META[userConfig.profile]?.label}
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsAuthenticated(false)}
            aria-label="Verrouiller la session"
            className={`h-9 rounded-xl text-[#6B5E5A] dark:text-[#FAF6F0]/55 hover:text-[#231A18] dark:hover:text-white hover:bg-[#EAE2D6]/60 dark:hover:bg-white/5 flex items-center transition ${
              sidebarExpanded ? 'w-full px-3 gap-3 justify-start' : 'w-9 justify-center'
            }`}
          >
            <Lock size={16} />
            {sidebarExpanded && <span className="text-xs font-medium">Verrouiller</span>}
          </button>
        </div>
      </aside>

      {/* ZONE PRINCIPALE */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* BARRE SUPÉRIEURE */}
        <header className="sticky top-0 z-20 bg-[#FAF6F0]/70 dark:bg-[#161211]/70 backdrop-blur-xl border-b border-[#E6DFD5]/70 dark:border-[#362E2B] px-5 sm:px-9 py-3 grid grid-cols-1 md:grid-cols-[1fr_minmax(320px,480px)_1fr] items-center gap-3">
          <div className="hidden md:block" />

          <div className="relative w-full">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7E7A]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'vault' && e.target.value.trim().length > 0) setActiveTab('vault');
              }}
              placeholder="Rechercher un document, organisme ou SIRET... (Ctrl+K)"
              className="w-full pl-10 pr-4 py-2 rounded-full bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md border border-[#E6DFD5] dark:border-[#362E2B] text-xs focus:outline-none focus:border-[#5E2C27]"
            />
          </div>

          <div className="flex items-center justify-end gap-1.5 shrink-0">
            {/* Menu Accessibilité */}
            <div className="relative" ref={a11yMenuRef}>
              <button
                type="button"
                onClick={() => setShowA11yMenu(!showA11yMenu)}
                className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition ${
                  ttsEnabled || deafMode || largeText || highContrast || reduceMotion
                    ? 'bg-[#5E2C27] border-[#5E2C27] text-white'
                    : 'bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md border-[#E6DFD5] dark:border-[#362E2B]'
                }`}
              >
                <Accessibility size={14} />
                <span>Accessibilité</span>
              </button>

              {showA11yMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white/95 dark:bg-[#1F1A18]/95 backdrop-blur-xl rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] shadow-xl p-4 z-40 space-y-1">
                  <div className="flex items-center justify-between border-b border-[#E6DFD5] dark:border-[#362E2B] pb-2 mb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                      Options d'accessibilité
                    </span>
                    <button type="button" onClick={() => setShowA11yMenu(false)} className="text-xs text-[#6B5E5A]">
                      Fermer
                    </button>
                  </div>

                  {[
                    { key: 'tts', IconEl: Volume2, label: 'Lecture vocale au survol', desc: 'Lit à voix haute l’élément survolé.', on: ttsEnabled, toggle: toggleTts },
                    { key: 'deaf', IconEl: EarOff, label: 'Mode Sourds & Malentendants', desc: 'Bandeau visuel et fiche écrite.', on: deafMode, toggle: () => setDeafMode(!deafMode) },
                    { key: 'large', IconEl: ALargeSmall, label: 'Texte agrandi', desc: 'Augmente la taille des textes.', on: largeText, toggle: () => setLargeText(!largeText) },
                    { key: 'contrast', IconEl: Contrast, label: 'Contraste renforcé', desc: 'Textes plus foncés et focus net.', on: highContrast, toggle: () => setHighContrast(!highContrast) },
                    { key: 'motion', IconEl: Pause, label: 'Réduire les animations', desc: 'Limite les mouvements.', on: reduceMotion, toggle: () => setReduceMotion(!reduceMotion) },
                  ].map(({ key, IconEl, label, desc, on, toggle }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={toggle}
                      className="w-full flex items-start gap-3 p-2.5 rounded-xl text-left hover:bg-[#FAF6F0] dark:hover:bg-[#282220] transition"
                    >
                      <span className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${on ? 'bg-[#5E2C27] text-white' : 'bg-[#F4EFE6] dark:bg-[#282220] text-[#6B5E5A]'}`}>
                        <IconEl size={15} />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-semibold">{label}</span>
                        <span className="block text-[11px] text-[#6B5E5A] mt-0.5">{desc}</span>
                      </span>
                      <span className={`mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${on ? 'bg-[#5E6B47] text-white' : 'bg-[#EFE9DF] text-[#6B5E5A]'}`}>
                        {on ? 'Activé' : 'Désactivé'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                title="Notifications d'échéance"
                className="p-2 rounded-lg text-[#6B5E5A] hover:bg-[#EAE2D6]/60 relative"
              >
                <Bell size={16} />
                {stats.priorityList.length > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[#5E2C27] text-white font-mono text-[9px] font-bold flex items-center justify-center">
                    {stats.priorityList.length}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-white/95 dark:bg-[#1F1A18]/95 backdrop-blur-xl rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] shadow-xl p-4 z-40 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-[#E6DFD5] dark:border-[#362E2B] pb-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                      Échéances prioritaires
                    </span>
                    <button type="button" onClick={() => setShowNotifMenu(false)} className="text-xs text-[#6B5E5A]">
                      Fermer
                    </button>
                  </div>
                  {stats.priorityList.map((d) => (
                    <div key={d.id} className="p-2.5 rounded-xl bg-[#FAF6F0] dark:bg-[#282220] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{d.title}</div>
                        <div className="text-[11px] text-[#6B5E5A] truncate">{d.issuer}</div>
                      </div>
                      <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-[#F5E8E7] text-[#7A352E] shrink-0">
                        {d.days < 0 ? `Expiré (${Math.abs(d.days)}j)` : `Dans ${d.days}j`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Thème Clair / Sombre */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="ml-1 px-3 py-1.5 rounded-full bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md border border-[#E6DFD5] dark:border-[#362E2B] text-xs font-semibold flex items-center gap-1.5"
            >
              {darkMode ? <Sun size={13} /> : <Moon size={13} />}
              <span>{darkMode ? 'Clair' : 'Sombre'}</span>
            </button>
          </div>
        </header>

        {deafMode && (
          <div className="bg-[#F5E8E7]/90 dark:bg-[#282220]/90 backdrop-blur-md border-b border-[#E6DFD5] px-5 sm:px-9 py-2.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#5E2C27] text-white">
                Mode LSF & Écrit
              </span>
              <span>Alertes visuelles renforcées et fiche de dialogue écrit activée en Mode Guichet.</span>
            </div>
            <button type="button" onClick={() => setDeafMode(false)} className="text-[11px] font-semibold underline text-[#5E2C27]">
              Désactiver
            </button>
          </div>
        )}

        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#1E1716] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs font-medium">
            <CheckCircle2 size={16} className="text-[#8DA16B]" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* CONTENU DES 7 VUES */}
        <main ref={mainViewRef} className="flex-1 max-w-[1140px] w-full mx-auto px-5 sm:px-9 py-7 sm:py-9">
          {/* VUE 1 : DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-9">
              <div className="stagger-panel flex flex-col lg:flex-row lg:items-start justify-between gap-8 border-b border-[#E6DFD5]/80 dark:border-[#362E2B] pb-8">
                <div className="max-w-[620px] space-y-4">
                  <h1 className="text-[28px] sm:text-[36px] font-semibold leading-[1.16] tracking-tight">
                    {stats.expired > 0 ? (
                      <>
                        Attention {userConfig.name}, vous avez{' '}
                        <span className="text-[#5E2C27] dark:text-[#D07A6E]">
                          {stats.expired} document{stats.expired > 1 ? 's' : ''} expiré{stats.expired > 1 ? 's' : ''}
                        </span>{' '}
                        à renouveler en priorité.
                      </>
                    ) : stats.soon > 0 ? (
                      <>
                        Bonjour {userConfig.name},{' '}
                        <span className="text-[#A95443]">
                          {stats.soon} document{stats.soon > 1 ? 's' : ''}
                        </span>{' '}
                        arrive{stats.soon > 1 ? 'nt' : ''} à échéance sous {alertThresholdDays} jours.
                      </>
                    ) : (
                      <>
                        Parfait {userConfig.name}, tous vos justificatifs sont{' '}
                        <span className="text-[#5E6B47]">conformes et à jour</span>.
                      </>
                    )}
                  </h1>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(true)}
                      className="px-4 py-2.5 rounded-full bg-[#5E2C27] hover:bg-[#4A211D] text-white text-xs font-semibold flex items-center gap-2 shadow-sm"
                    >
                      <PlusCircle size={15} />
                      <span>Archiver un document</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('procedures')}
                      className="px-4 py-2.5 rounded-full bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md border border-[#E6DFD5] dark:border-[#362E2B] text-xs font-semibold flex items-center gap-2"
                    >
                      <ClipboardList size={15} className="text-[#5E2C27]" />
                      <span>Suivre une démarche</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowAnalysisPanel(!showAnalysisPanel)}
                      className="px-2.5 py-2 text-xs font-medium text-[#6B5E5A] flex items-center gap-1"
                    >
                      <span>Analyse détaillée</span>
                      {showAnalysisPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>

                  {showAnalysisPanel && (
                    <div className="p-4 rounded-2xl bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md border border-[#E6DFD5] dark:border-[#362E2B] text-xs text-[#6B5E5A] space-y-1">
                      <div>• Titulaire : <strong className="text-[#231A18] dark:text-white">{userConfig.name}</strong> ({userConfig.email})</div>
                      <div>• Profil actif : <strong className="text-[#231A18] dark:text-white">{PROFILES_META[userConfig.profile]?.label}</strong></div>
                      <div>• Coffre local : <strong className="font-mono">{stats.total}</strong> justificatifs indexés dans IndexedDB.</div>
                    </div>
                  )}
                </div>

                <div className="lg:border-l lg:border-[#E6DFD5]/80 dark:lg:border-[#362E2B] lg:pl-10 grid grid-cols-2 gap-x-10 gap-y-5 lg:pt-1 shrink-0">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">Total archivé</div>
                    <div className="font-mono text-[26px] font-semibold mt-0.5">{stats.total}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">Conformes</div>
                    <div className="font-mono text-[26px] font-semibold text-[#5E6B47] mt-0.5">{stats.valid}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">Sous {alertThresholdDays}j</div>
                    <div className="font-mono text-[26px] font-semibold text-[#A95443] mt-0.5">{stats.soon}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">Expirés</div>
                    <div className="font-mono text-[26px] font-semibold text-[#5E2C27] dark:text-[#D07A6E] mt-0.5">{stats.expired}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="stagger-panel lg:col-span-5 space-y-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                        <PieChart size={12} />
                        <span>Répartition du coffre</span>
                      </div>
                      <h2 className="text-lg font-semibold mt-0.5">État de conformité</h2>
                    </div>
                    <span className="font-mono text-xs text-[#6B5E5A]">{stats.total} pièces</span>
                  </div>

                  <div className="flex justify-center py-2">
                    <ConformityDonut
                      validCount={stats.valid}
                      soonCount={stats.soon}
                      expiredCount={stats.expired}
                      totalCount={stats.total}
                    />
                  </div>

                  <div className="divide-y divide-[#E6DFD5]/80 dark:divide-[#362E2B] pt-1">
                    <div className="py-3.5 flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <span className="w-[3px] h-5 rounded-full bg-[#5E6B47]" />
                        <span className="font-medium">Conformes & Valides</span>
                      </div>
                      <div className="flex items-center gap-3 font-mono">
                        <span className="font-semibold">{stats.valid}</span>
                        <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-[#1F1A18]/80 backdrop-blur-sm border border-[#E6DFD5] text-[11px] text-[#6B5E5A]">
                          {stats.validPct}%
                        </span>
                      </div>
                    </div>

                    <div className="py-3.5 flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <span className="w-[3px] h-5 rounded-full bg-[#A95443]" />
                        <span className="font-medium">À renouveler bientôt</span>
                      </div>
                      <div className="flex items-center gap-3 font-mono">
                        <span className="font-semibold">{stats.soon}</span>
                        <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-[#1F1A18]/80 backdrop-blur-sm border border-[#E6DFD5] text-[11px] text-[#6B5E5A]">
                          {stats.soonPct}%
                        </span>
                      </div>
                    </div>

                    <div className="py-3.5 flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-3">
                        <span className="w-[3px] h-5 rounded-full bg-[#5E2C27]" />
                        <span className="font-medium">Expirés (Urgent)</span>
                      </div>
                      <div className="flex items-center gap-3 font-mono">
                        <span className="font-semibold">{stats.expired}</span>
                        <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-[#1F1A18]/80 backdrop-blur-sm border border-[#E6DFD5] text-[11px] text-[#6B5E5A]">
                          {stats.expiredPct}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="stagger-panel lg:col-span-7 space-y-8">
                  <div className="space-y-3.5">
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E3F33]">
                          Action recommandée
                        </span>
                        <h2 className="text-lg font-semibold mt-0.5">Échéances prioritaires à surveiller</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('calendar')}
                        className="text-xs font-semibold text-[#5E2C27] dark:text-[#D07A6E] hover:underline"
                      >
                        Tout le calendrier →
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {stats.priorityList.slice(0, 3).map((doc) => (
                        <div
                          key={doc.id}
                          onClick={() => { setInspectedDoc(doc); setInspectMode('watermark'); }}
                          className="editorial-card pl-3.5 pr-4 py-3.5 rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] bg-white/80 dark:bg-[#1F1A18]/75 backdrop-blur-md flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className={`w-[3px] h-9 rounded-full shrink-0 ${doc.days < 0 ? 'bg-[#5E2C27]' : 'bg-[#A95443]'}`} />
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-semibold truncate">{doc.title}</div>
                              <div className="text-[11px] text-[#6B5E5A] truncate mt-0.5">
                                {doc.issuer} • Expire le <span className="font-mono">{formatDateFR(doc.expiryDate)}</span>
                              </div>
                            </div>
                          </div>
                          <span className="font-mono text-[11px] font-medium text-[#6B5E5A] shrink-0">
                            {doc.days < 0 ? `Expiré (${Math.abs(doc.days)}j)` : `Dans ${doc.days}j`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                          Activité récente
                        </span>
                        <h2 className="text-lg font-semibold mt-0.5">Dernières pièces ajoutées au coffre</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('vault')}
                        className="text-xs font-semibold text-[#5E2C27] dark:text-[#D07A6E] hover:underline"
                      >
                        Voir les {stats.total} pièces →
                      </button>
                    </div>

                    <div className="divide-y divide-[#E6DFD5]/80 dark:divide-[#362E2B] border-t border-b border-[#E6DFD5]/80 dark:border-[#362E2B]">
                      {documents.slice(1, 4).map((doc) => {
                        const days = getDaysRemaining(doc.expiryDate);
                        const barColor =
                          days < 0 ? 'bg-[#5E2C27]' : days <= alertThresholdDays ? 'bg-[#A95443]' : 'bg-[#5E6B47]';
                        return (
                          <div key={doc.id} className="py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <span className={`w-[3px] h-8 rounded-full shrink-0 ${barColor}`} />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs sm:text-sm font-semibold truncate">{doc.title}</span>
                                  <span className="text-[11px] text-[#8C7E7A] shrink-0">• {doc.category}</span>
                                </div>
                                <div className="text-[11px] text-[#6B5E5A] truncate">{doc.issuer}</div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 ml-auto">
                              <span className="font-mono text-[11px] font-medium text-[#6B5E5A] mr-1">
                                {days < 0 ? `Expiré (${Math.abs(days)}j)` : days <= alertThresholdDays ? `Dans ${days}j` : `Valide (${days}j)`}
                              </span>
                              <button
                                type="button"
                                onClick={() => { setInspectedDoc(doc); setInspectMode('guichet'); }}
                                title="Mode Guichet"
                                className="p-1.5 rounded-lg hover:bg-[#EAE2D6]/60 text-[#6B5E5A]"
                              >
                                <Maximize2 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleFavorite(doc)}
                                title="Favori"
                                className={`p-1.5 rounded-lg hover:bg-[#EAE2D6]/60 ${doc.favorite ? 'text-[#5E2C27]' : 'text-[#8C7E7A]'}`}
                              >
                                <Star size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => { setInspectedDoc(doc); setInspectMode('watermark'); }}
                                title="Filigrane sécurisé"
                                className="p-1.5 rounded-lg hover:bg-[#EAE2D6]/60 text-[#6B5E5A]"
                              >
                                <Shield size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VUE 2 : BANQUE & FISCALITÉ */}
          {activeTab === 'banking' && (
            <div className="stagger-panel">
              <BankingTaxView
                userConfig={userConfig}
                documents={documents}
                onInspectDoc={(doc, m) => { setInspectedDoc(doc); setInspectMode(m); }}
                showToast={showToast}
              />
            </div>
          )}

          {/* VUE 3 : COFFRE-FORT NUMÉRIQUE */}
          {activeTab === 'vault' && (
            <div className="stagger-panel space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD5]/80 dark:border-[#362E2B] pb-6">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                    Stockage local IndexedDB
                  </span>
                  <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight mt-1">
                    Coffre-fort Numérique <span className="font-mono text-xl text-[#6B5E5A]">({filteredDocuments.length})</span>
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2.5 rounded-full bg-[#5E2C27] text-white text-xs font-semibold flex items-center gap-2"
                >
                  <PlusCircle size={15} />
                  <span>Archiver un document</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {['Toutes', 'Identité', 'Logement', 'Banque & Impôts', 'Véhicule', 'Santé & Social'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                      categoryFilter === cat
                        ? 'bg-[#5E2C27] text-white'
                        : 'bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md border border-[#E6DFD5] dark:border-[#362E2B] text-[#6B5E5A]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredDocuments.map((doc) => {
                  const days = getDaysRemaining(doc.expiryDate);
                  const statusBar =
                    days < 0 ? 'bg-[#5E2C27]' : days <= alertThresholdDays ? 'bg-[#A95443]' : 'bg-[#5E6B47]';
                  return (
                    <div key={doc.id} className="editorial-card bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md rounded-2xl p-6 border border-[#E6DFD5] dark:border-[#362E2B] flex flex-col justify-between gap-4">
                      <div className="flex items-stretch gap-3.5">
                        <span className={`w-[3px] rounded-full shrink-0 ${statusBar}`} />
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                              {doc.category}
                            </span>
                            <span className="font-mono text-[11px] font-medium text-[#6B5E5A]">
                              {days < 0 ? `Expiré (${Math.abs(days)}j)` : days <= alertThresholdDays ? `Dans ${days}j` : `Valide (${days}j)`}
                            </span>
                          </div>
                          <div>
                            <h3 className="text-base font-semibold">{doc.title}</h3>
                            <p className="text-xs text-[#6B5E5A] mt-0.5">
                              {doc.issuer} • <span className="font-mono">SIRET {doc.siret}</span>
                            </p>
                          </div>
                          <p className="text-xs text-[#6B5E5A] leading-relaxed">{doc.summary}</p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E6DFD5]/80 dark:border-[#362E2B] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[#8C7E7A]">
                          Échéance : <span className="font-mono">{formatDateFR(doc.expiryDate)}</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => { setInspectedDoc(doc); setInspectMode('guichet'); }}
                            className="px-3 py-1.5 rounded-lg bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] text-xs font-semibold flex items-center gap-1"
                          >
                            <Maximize2 size={12} /> Guichet
                          </button>
                          <button
                            type="button"
                            onClick={() => { setInspectedDoc(doc); setInspectMode('watermark'); }}
                            className="px-3 py-1.5 rounded-lg bg-[#5E2C27] text-white text-xs font-semibold flex items-center gap-1"
                          >
                            <Shield size={12} /> Filigrane
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadICSFile(doc)}
                            title="Exporter .ics"
                            className="p-1.5 rounded-lg hover:bg-[#FAF6F0] text-[#6B5E5A]"
                          >
                            <CalendarPlus size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDocument(doc.id)}
                            title="Supprimer"
                            className="p-1.5 rounded-lg hover:bg-[#F5E8E7] text-[#7A352E]"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VUE 4 : DÉMARCHES GUIDÉES PAR PROFIL */}
          {activeTab === 'procedures' && (
            <div className="stagger-panel space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD5]/80 dark:border-[#362E2B] pb-6">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                    Accompagnement • {PROFILES_META[userConfig.profile]?.label}
                  </span>
                  <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight mt-1">
                    Démarches Administratives
                  </h1>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(PROFILES_META).map(([key, meta]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updateUserConfig({ ...userConfig, profile: key })}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                        userConfig.profile === key
                          ? 'bg-[#5E2C27] text-white'
                          : 'bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md border border-[#E6DFD5] dark:border-[#362E2B]'
                      }`}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {(PROCEDURES_BY_PROFILE[userConfig.profile] || PROCEDURES_BY_PROFILE.actif).map((proc) => {
                  const checks = proc.requiredCategories.map((cat) => {
                    const found = documents.find((d) => d.category === cat);
                    const isValid = found && getDaysRemaining(found.expiryDate) >= 0;
                    return { cat, found, isValid };
                  });
                  const ready = checks.filter((c) => c.isValid).length;

                  return (
                    <div key={proc.id} className="editorial-card bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md rounded-2xl p-6 sm:p-7 border border-[#E6DFD5] dark:border-[#362E2B] space-y-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-medium text-[#8E3F33]">{proc.agency} • Délai : {proc.delay}</span>
                          <h2 className="text-lg font-semibold mt-0.5">{proc.title}</h2>
                        </div>
                        <span className="font-mono text-[11px] font-semibold px-3 py-1 rounded-full bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5]">
                          {ready}/{checks.length} prêtes
                        </span>
                      </div>

                      <p className="text-xs text-[#6B5E5A] leading-relaxed">{proc.description}</p>

                      <div className="space-y-2">
                        {checks.map((c, i) => (
                          <div key={i} className="p-3 rounded-xl bg-[#FAF6F0]/90 dark:bg-[#282220]/90 flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2">
                              {c.isValid ? (
                                <CheckCircle2 size={15} className="text-[#5E6B47]" />
                              ) : (
                                <AlertCircle size={15} className="text-[#8E3F33]" />
                              )}
                              <span className="font-semibold">{c.cat} :</span>
                              <span className="text-[#6B5E5A]">{c.found ? c.found.title : 'Manquant'}</span>
                            </div>
                            {!c.isValid && (
                              <button type="button" onClick={() => setShowAddModal(true)} className="font-semibold text-[#5E2C27] underline">
                                Mettre à jour
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      <ol className="space-y-1.5 pt-2 border-t border-[#E6DFD5]/80 dark:border-[#362E2B] text-xs text-[#6B5E5A] list-decimal list-inside">
                        {proc.steps.map((s, idx) => <li key={idx}>{s}</li>)}
                      </ol>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VUE 5 : GUICHETS PUBLICS */}
          {activeTab === 'directory' && (
            <div className="stagger-panel">
              <PublicDirectoryView showToast={showToast} />
            </div>
          )}

          {/* VUE 6 : ÉCHÉANCIER .ICS */}
          {activeTab === 'calendar' && (
            <div className="stagger-panel space-y-6">
              <div className="border-b border-[#E6DFD5]/80 dark:border-[#362E2B] pb-6">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                  Export iCalendar (.ics)
                </span>
                <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight mt-1">
                  Échéancier Administratif
                </h1>
              </div>

              <div className="bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] divide-y divide-[#E6DFD5]/80 dark:divide-[#362E2B]">
                {[...documents]
                  .sort((a, b) => getDaysRemaining(a.expiryDate) - getDaysRemaining(b.expiryDate))
                  .map((doc) => {
                    const days = getDaysRemaining(doc.expiryDate);
                    return (
                      <div key={doc.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <div className="text-[11px] text-[#8C7E7A]">
                            Échéance : <span className="font-mono">{formatDateFR(doc.expiryDate)}</span>
                          </div>
                          <div className="text-sm font-semibold mt-0.5">{doc.title}</div>
                          <div className="text-xs text-[#6B5E5A]">{doc.issuer}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono text-[11px] font-semibold px-3 py-1 rounded-full ${
                              days < 0 || days <= alertThresholdDays
                                ? 'bg-[#F6E9E8] text-[#7A352E]'
                                : 'bg-[#FAF6F0] border border-[#E6DFD5] text-[#5E6B47]'
                            }`}
                          >
                            {days < 0 ? `Expiré (${Math.abs(days)}j)` : `Dans ${days}j`}
                          </span>
                          <button
                            type="button"
                            onClick={() => downloadICSFile(doc)}
                            className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] text-xs font-semibold flex items-center gap-1.5 hover:border-[#5E2C27]"
                          >
                            <CalendarPlus size={14} className="text-[#5E2C27]" />
                            Exporter .ics
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* VUE 7 : PARAMÈTRES & SAUVEGARDE */}
          {activeTab === 'settings' && (
            <div className="stagger-panel space-y-6 max-w-3xl">
              <div className="border-b border-[#E6DFD5]/80 dark:border-[#362E2B] pb-6">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                  Préférences & Profil
                </span>
                <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight mt-1">
                  Paramètres & Sauvegarde
                </h1>
              </div>

              <div className="bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md p-6 sm:p-7 rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] space-y-4">
                <div>
                  <h2 className="text-lg font-semibold">Profil administratif</h2>
                  <p className="text-xs text-[#6B5E5A] mt-0.5">
                    Adapte automatiquement les démarches recommandées et les listes de justificatifs requis.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {Object.entries(PROFILES_META).map(([key, meta]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        updateUserConfig({ ...userConfig, profile: key });
                        showToast(`Profil "${meta.label}" activé.`);
                      }}
                      className={`p-4 rounded-xl border text-left transition ${
                        userConfig.profile === key
                          ? 'border-[#5E2C27] bg-[#F5E8E7]/70 dark:bg-[#5E2C27]/25'
                          : 'border-[#E6DFD5] dark:border-[#362E2B] bg-[#FAF6F0]/70 dark:bg-[#282220]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{meta.label}</div>
                      <div className="text-[11px] text-[#6B5E5A] mt-0.5">{meta.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white/85 dark:bg-[#1F1A18]/85 backdrop-blur-md p-6 sm:p-7 rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] space-y-4">
                <h2 className="text-lg font-semibold">Seuil d’alerte & Sauvegarde JSON</h2>
                <div className="flex items-center justify-between py-2 border-b border-[#E6DFD5]/80 dark:border-[#362E2B] text-xs">
                  <span className="font-semibold">Délai d’anticipation des échéances</span>
                  <select
                    value={alertThresholdDays}
                    onChange={(e) => setAlertThresholdDays(Number(e.target.value))}
                    className="px-3 py-1.5 rounded-lg bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] font-mono font-bold text-[#8E3F33]"
                  >
                    <option value={15}>15 jours</option>
                    <option value={30}>30 jours</option>
                    <option value={60}>60 jours</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="px-4 py-2.5 rounded-full bg-[#5E2C27] text-white text-xs font-semibold flex items-center gap-2"
                  >
                    <Download size={14} /> Exporter le coffre (.json)
                  </button>
                  <label className="px-4 py-2.5 rounded-full bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] text-xs font-semibold flex items-center gap-2 cursor-pointer">
                    <Upload size={14} /> Importer une sauvegarde (.json)
                    <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
                  </label>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <AddDocumentModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddDocument}
      />

      <DocumentInspectorModal
        doc={inspectedDoc}
        initialMode={inspectMode}
        userName={userConfig.name}
        deafMode={deafMode}
        onClose={() => setInspectedDoc(null)}
      />
    </div>
  );
}