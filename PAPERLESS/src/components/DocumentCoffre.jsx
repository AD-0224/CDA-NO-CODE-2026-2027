import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  UploadCloud,
  Maximize2,
  CalendarPlus,
  Download,
} from 'lucide-react';
import { searchOfficialCompanies } from '../services/apiClient.js';
import { formatDateFR, downloadICSFile } from '../utils/storageUtils.js';

/* ============================================================================
   1. MODALE D'AJOUT DE DOCUMENT + AUTO-COMPLÉTION SIRET (AXIOS)
   ============================================================================ */
export function AddDocumentModal({ isOpen, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Identité');
  const [issuer, setIssuer] = useState('');
  const [siret, setSiret] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [expiryDate, setExpiryDate] = useState('');
  const [reference, setReference] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState(null);

  const [suggestions, setSuggestions] = useState([]);
  const [loadingSiret, setLoadingSiret] = useState(false);

  if (!isOpen) return null;

  const handleSearchOrg = async (query) => {
    setIssuer(query);
    if (query.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    setLoadingSiret(true);
    try {
      const results = await searchOfficialCompanies(query);
      setSuggestions(results.slice(0, 4));
    } catch {
      setSuggestions([]);
    } finally {
      setLoadingSiret(false);
    }
  };

  const pickOrg = (org) => {
    setIssuer(org.nom_complet || org.nom_raison_sociale || '');
    setSiret(org.siege?.siret || org.siren || '');
    setSuggestions([]);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ''));

    const reader = new FileReader();
    reader.onload = () => setFileDataUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !issuer.trim()) return;

    onSave({
      id: 'doc-' + Date.now(),
      title: title.trim(),
      category,
      issuer: issuer.trim(),
      siret: siret.trim() || 'Non renseigné',
      issueDate,
      expiryDate: expiryDate || null,
      reference: reference.trim() || 'DOC-' + Math.floor(100000 + Math.random() * 900000),
      favorite: false,
      fileName,
      fileDataUrl,
      summary: `Justificatif archivé localement dans IndexedDB — Émetteur certifié : ${issuer.trim()}.`,
    });

    // Réinitialisation du formulaire
    setTitle('');
    setIssuer('');
    setSiret('');
    setExpiryDate('');
    setFileName('');
    setFileDataUrl(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF6F0] dark:bg-[#1F1A18] w-full max-w-lg rounded-3xl border border-[#E6DFD5] dark:border-[#362E2B] shadow-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-[#E6DFD5] dark:border-[#362E2B] pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
              Coffre-fort IndexedDB
            </span>
            <h3 className="text-xl font-semibold mt-0.5">Archiver une pièce justificative</h3>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-[#EAE2D6]/60">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex flex-col items-center justify-center p-4 border border-dashed border-[#C9BFAF] rounded-2xl bg-white dark:bg-[#282220] hover:border-[#5E2C27] cursor-pointer transition">
            <UploadCloud size={22} className="text-[#5E2C27] mb-1" />
            <span className="text-xs font-semibold text-center">
              {fileName ? `Fichier sélectionné : ${fileName}` : 'Importer un fichier PDF ou Image (stockage local)'}
            </span>
            <input type="file" accept=".pdf,image/*" onChange={handleFileChange} className="hidden" />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Nom du document *</label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Carte Nationale d'Identité"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Catégorie</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-sm"
              >
                <option value="Identité">Identité</option>
                <option value="Logement">Logement</option>
                <option value="Banque & Impôts">Banque & Impôts</option>
                <option value="Véhicule">Véhicule</option>
                <option value="Santé & Social">Santé & Social</option>
              </select>
            </div>
          </div>

          <div className="relative">
            <label className="flex items-center justify-between text-xs font-semibold mb-1">
              <span>Organisme émetteur * (API Entreprises État)</span>
              {loadingSiret && <span className="text-[11px] text-[#7A352E]">Vérification SIRET…</span>}
            </label>
            <input
              required
              type="text"
              value={issuer}
              onChange={(e) => handleSearchOrg(e.target.value)}
              placeholder="Ex: EDF, Mairie de Courbevoie, DGFIP, Dekra…"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-sm"
            />
            {suggestions.length > 0 && (
              <div className="absolute z-20 left-0 right-0 mt-1 bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] rounded-xl shadow-lg overflow-hidden">
                {suggestions.map((ent, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => pickOrg(ent)}
                    className="w-full text-left px-3.5 py-2 hover:bg-[#FAF6F0] dark:hover:bg-[#362E2B] border-b last:border-b-0 border-[#E6DFD5]/50 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-semibold truncate">{ent.nom_complet}</span>
                    <span className="font-mono text-[10px] text-[#5E6B47] shrink-0">
                      SIRET {ent.siege?.siret || ent.siren}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">SIRET</label>
              <input
                type="text"
                value={siret}
                onChange={(e) => setSiret(e.target.value)}
                placeholder="14 chiffres"
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Date d'émission</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Échéance</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E6DFD5] dark:border-[#362E2B]">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#EAE2D6]/50">
              Annuler
            </button>
            <button type="submit" className="px-5 py-2.5 rounded-full bg-[#5E2C27] hover:bg-[#4A211D] text-white text-xs font-semibold">
              Archiver dans le coffre
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
   2. MODALE FILIGRANE SÉCURISÉ (CANVAS) & MODE GUICHET PLEIN ÉCRAN
   ============================================================================ */
export function DocumentInspectorModal({ doc, initialMode = 'watermark', userName, deafMode, onClose }) {
  const [mode, setMode] = useState(initialMode);
  const [purpose, setPurpose] = useState('Dossier Administratif — Copie Certifiée');
  const canvasRef = useRef(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, doc]);

  // Dessin de la copie filigranée sur Canvas HTML5
  useEffect(() => {
    if (!doc || mode !== 'watermark' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const w = 680;
    const h = 420;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#5E2C27';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    ctx.fillStyle = '#231A18';
    ctx.font = '600 20px "Inter", sans-serif';
    ctx.fillText(doc.title, 40, 62);

    ctx.fillStyle = '#6B5E5A';
    ctx.font = '12px Inter, sans-serif';
    ctx.fillText(`ÉMETTEUR : ${doc.issuer} • SIRET : ${doc.siret || 'N/A'}`, 40, 88);
    ctx.fillText(`TITULAIRE : ${userName} • RÉFÉRENCE : ${doc.reference || 'N/A'}`, 40, 110);
    ctx.fillText(`ÉMIS LE : ${formatDateFR(doc.issueDate)} • ÉCHÉANCE : ${formatDateFR(doc.expiryDate)}`, 40, 132);

    ctx.strokeStyle = '#E6DFD5';
    ctx.beginPath();
    ctx.moveTo(40, 152);
    ctx.lineTo(w - 40, 152);
    ctx.stroke();

    ctx.fillStyle = '#231A18';
    ctx.font = '14px "Inter", sans-serif';
    const text = doc.summary || '';
    ctx.fillText(text.slice(0, 80), 40, 185);
    if (text.length > 80) ctx.fillText(text.slice(80, 160), 40, 208);

    ctx.strokeStyle = '#5E6B47';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(40, 250, 240, 68);
    ctx.fillStyle = '#5E6B47';
    ctx.font = 'bold 11px Inter, sans-serif';
    ctx.fillText('ARCHIVÉ LOCALEMENT (INDEXEDDB)', 54, 276);
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText(`DATE : ${new Date().toLocaleDateString('fr-FR')}`, 54, 298);

    // Filigrane diagonal répété
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((-22 * Math.PI) / 180);
    ctx.fillStyle = 'rgba(94, 44, 39, 0.16)';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    const line = `USAGE EXCLUSIF : ${purpose.toUpperCase()} — ${new Date().toLocaleDateString('fr-FR')}`;
    for (let y = -200; y <= 200; y += 56) {
      ctx.fillText(line, 0, y);
    }
    ctx.restore();
  }, [doc, mode, purpose, userName]);

  if (!doc) return null;

  const downloadPNG = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-filigrane.png`;
    a.click();
  };

  if (mode === 'guichet') {
    return (
      <div className="fixed inset-0 z-50 guichet-overlay flex flex-col justify-between p-6 sm:p-12 overflow-y-auto">
        <div className="flex items-center justify-between border-b border-neutral-300 pb-4">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-md bg-black text-white text-xs font-bold uppercase tracking-wider">
              Mode Guichet Plein Écran
            </span>
            <span className="text-xs text-neutral-600">Présentation agent administratif</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMode('watermark')}
              className="px-4 py-2 rounded-xl border border-black font-semibold text-xs hover:bg-neutral-100"
            >
              Version Filigranée
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-black text-white font-semibold text-xs flex items-center gap-1.5"
            >
              <X size={16} /> Fermer
            </button>
          </div>
        </div>

        <div className="my-auto py-8 max-w-4xl mx-auto w-full space-y-6">
          {deafMode && (
            <div className="p-5 rounded-2xl bg-neutral-100 border-2 border-black text-black">
              <div className="text-xs font-bold uppercase tracking-wider">
                Communication écrite — Accessibilité Sourds & Malentendants
              </div>
              <p className="text-lg font-medium mt-2 leading-relaxed">
                « Bonjour, je suis une personne sourde ou malentendante. Voici mon justificatif officiel. Merci de privilégier l’échange écrit pour toute précision complémentaire. »
              </p>
            </div>
          )}

          <div className="border-2 border-black rounded-3xl p-8 sm:p-10 space-y-6 bg-white">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-widest text-neutral-500">{doc.category}</div>
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-black mt-1">{doc.title}</h2>
              </div>
              <div className="px-4 py-2 rounded-xl border border-black font-mono text-sm font-bold">
                RÉF : {doc.reference}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-neutral-200">
              <div>
                <span className="block text-xs uppercase text-neutral-500">Titulaire</span>
                <span className="font-bold text-2xl">{userName}</span>
              </div>
              <div>
                <span className="block text-xs uppercase text-neutral-500">Organisme Émetteur</span>
                <span className="font-bold text-xl">{doc.issuer}</span>
                <span className="block font-mono text-xs text-neutral-600">SIRET : {doc.siret}</span>
              </div>
              <div>
                <span className="block text-xs uppercase text-neutral-500">Date d’émission</span>
                <span className="font-mono font-bold text-xl">{formatDateFR(doc.issueDate)}</span>
              </div>
              <div>
                <span className="block text-xs uppercase text-neutral-500">Fin de validité</span>
                <span className="font-mono font-bold text-xl">{formatDateFR(doc.expiryDate)}</span>
              </div>
            </div>

            <p className="text-base text-neutral-800 bg-neutral-100 p-4 rounded-xl">{doc.summary}</p>
          </div>
        </div>

        <div className="text-center text-xs text-neutral-500">PAPERLESS — Coffre-fort numérique local</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF6F0] dark:bg-[#1F1A18] w-full max-w-3xl rounded-3xl border border-[#E6DFD5] dark:border-[#362E2B] shadow-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DFD5] dark:border-[#362E2B] pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
              Protection par filigrane
            </span>
            <h3 className="text-xl font-semibold mt-0.5">{doc.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('guichet')}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-xs font-semibold flex items-center gap-1.5"
            >
              <Maximize2 size={14} /> Mode Guichet
            </button>
            <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-[#EAE2D6]/50">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold">Mention du filigrane :</label>
          <input
            type="text"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-sm"
          />
        </div>

        <div className="rounded-2xl overflow-hidden border border-[#E6DFD5] dark:border-[#362E2B] bg-white p-2">
          <canvas ref={canvasRef} className="w-full h-auto rounded-xl" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => downloadICSFile(doc)}
            className="px-4 py-2.5 rounded-full bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-xs font-semibold flex items-center gap-2"
          >
            <CalendarPlus size={15} className="text-[#5E2C27]" />
            Rappel calendrier (.ics)
          </button>
          <button
            type="button"
            onClick={downloadPNG}
            className="px-5 py-2.5 rounded-full bg-[#5E2C27] hover:bg-[#4A211D] text-white text-xs font-semibold flex items-center gap-2"
          >
            <Download size={15} />
            Télécharger avec filigrane (.PNG)
          </button>
        </div>
      </div>
    </div>
  );
}