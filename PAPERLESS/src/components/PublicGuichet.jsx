import React, { useState, useEffect } from 'react';
import { searchAddressBAN, getPublicEstablishments } from '../services/apiClient.js';

export default function PublicDirectoryView({ showToast }) {
  const [cityQuery, setCityQuery] = useState('92400 Courbevoie');
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSearchOffices = async (queryText) => {
    const q = queryText.trim();
    if (!q) return;

    setLoading(true);
    setErrorMsg('');

    try {
      // Étape 1 : Récupérer le code INSEE (citycode) via ton apiClient.js
      const feature = await searchAddressBAN(q);

      if (!feature?.properties?.citycode) {
        setOffices([]);
        setErrorMsg('Commune introuvable. Essayez un code postal (ex : 93100) ou un nom de ville.');
        return;
      }

      const citycode = feature.properties.citycode;
      const cityName = feature.properties.city || feature.properties.name || q;

      // Étape 2 : Charger les guichets publics via ton apiClient.js
      const list = await getPublicEstablishments(citycode);

      if (list.length > 0) {
        setOffices(list);
        showToast(`${list.length} guichet(s) public(s) chargé(s) pour ${cityName}.`);
      } else {
        setOffices([]);
        setErrorMsg(`Aucun guichet trouvé pour ${cityName} dans l'annuaire officiel.`);
      }
    } catch (err) {
      setOffices([]);
      setErrorMsg(err.message || "L'annuaire officiel ne répond pas pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearchOffices(cityQuery);
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E6DFD5] dark:border-[#362E2B] pb-6">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
          Annuaire officiel de proximité (Axios)
        </span>
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight mt-1">
          Mairies & Centres des Finances Publiques
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSearchOffices(cityQuery);
        }}
        className="bg-white dark:bg-[#1F1A18] p-5 rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={cityQuery}
          onChange={(e) => setCityQuery(e.target.value)}
          aria-label="Code postal ou commune"
          placeholder="Code postal ou commune..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-[#5E2C27] text-white text-xs font-semibold disabled:opacity-60"
        >
          {loading ? 'Recherche…' : 'Localiser les guichets'}
        </button>
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-[#F5E8E7] dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-xs text-[#7A352E] dark:text-[#D07A6E] font-medium"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {offices.map((office, idx) => (
          <div
            key={idx}
            className="editorial-card bg-white dark:bg-[#1F1A18] p-6 rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] space-y-2"
          >
            <div className="font-semibold text-base">{office.properties?.nom}</div>
            <div className="text-xs text-[#6B5E5A]">
              {office.properties?.adresses?.[0]?.lignes?.join(', ')}
            </div>
            <div className="flex items-center justify-between pt-2 text-xs text-[#7A352E]">
              <span className="font-mono">{office.properties?.telephone || 'Accueil sur place'}</span>
              {office.properties?.url && (
                <a href={office.properties.url} target="_blank" rel="noreferrer" className="font-semibold underline">
                  Site officiel ↗
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}