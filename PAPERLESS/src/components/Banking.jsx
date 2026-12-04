import React, { useState, useMemo } from 'react';
import { RefreshCw, BadgeEuro, MapPin } from 'lucide-react';
import { searchAddressBAN, getCadastreParcelle } from '../services/apiClient.js';

const INITIAL_DSP2_OPERATIONS = [
  {
    id: 'op-1',
    date: '15/11/2026',
    merchant: 'DGFIP IMPOT REVENU',
    subLabel: 'PRLV SEPA DGFIP PRELEVEMENT SOURCE',
    qualification: 'Impôt sur le revenu (PAS)',
    amount: -248.0,
    matchedDocTitle: 'Avis d’Imposition sur le Revenu',
  },
  {
    id: 'op-2',
    date: '18/10/2026',
    merchant: 'DGFIP TAXE FONCIERE',
    subLabel: 'PRLV SEPA TRESOR PUBLIC TAXE FONCIERE',
    qualification: 'Taxe Foncière (Bien principal)',
    amount: -912.0,
    matchedDocTitle: 'Facture Électricité & Domicile',
  },
  {
    id: 'op-3',
    date: '05/11/2026',
    merchant: 'EDF PARTICULIERS',
    subLabel: 'PRLV SEPA EDF CONTRAT ENERGIE',
    qualification: 'Charge logement déductible',
    amount: -84.5,
    matchedDocTitle: 'Facture Électricité & Domicile',
  },
  {
    id: 'op-4',
    date: '02/11/2026',
    merchant: 'MAIF ASSURANCES',
    subLabel: 'PRLV SEPA MAIF MULTIRISQUE HABITATION',
    qualification: 'Assurance Habitation',
    amount: -32.9,
    matchedDocTitle: 'Facture Électricité & Domicile',
  },
];

export default function BankingTaxView({ userConfig, documents, onInspectDoc, showToast }) {
  const [taxableIncome, setTaxableIncome] = useState(34200);
  const [fiscalParts, setFiscalParts] = useState(1);

  const [propertyAddress, setPropertyAddress] = useState('12 Rue de la Paix, 75002 Paris');
  const [cadastreData, setCadastreData] = useState({
    normalizedAddress: '12 Rue de la Paix 75002 Paris',
    commune: '75056',
    section: 'AB',
    numero: '0051',
    surface: 720,
    estimatedTax: 9216,
  });
  const [loadingCadastre, setLoadingCadastre] = useState(false);

  const [operations, setOperations] = useState(INITIAL_DSP2_OPERATIONS);
  const [syncingDsp2, setSyncingDsp2] = useState(false);

  // Calcul barème progressif DGFIP
  const taxCalculation = useMemo(() => {
    const income = Math.max(0, Number(taxableIncome) || 0);
    const parts = Math.max(1, Number(fiscalParts) || 1);
    const quotient = income / parts;

    let taxPerPart = 0;
    if (quotient > 11294) taxPerPart += (Math.min(quotient, 28797) - 11294) * 0.11;
    if (quotient > 28797) taxPerPart += (Math.min(quotient, 82341) - 28797) * 0.3;
    if (quotient > 82341) taxPerPart += (Math.min(quotient, 177106) - 82341) * 0.41;
    if (quotient > 177106) taxPerPart += (quotient - 177106) * 0.45;

    const totalTax = Math.round(taxPerPart * parts);
    const averageRate = income > 0 ? ((totalTax / income) * 100).toFixed(1) : '0.0';
    return { totalTax, averageRate };
  }, [taxableIncome, fiscalParts]);

  // Appel chaîné Axios : BAN (coordonnées) -> Cadastre IGN (parcelle)
  const handleIdentifyProperty = async () => {
    if (!propertyAddress.trim()) return;
    setLoadingCadastre(true);
    try {
      const feature = await searchAddressBAN(propertyAddress);
      if (feature) {
        const [lon, lat] = feature.geometry.coordinates;
        const citycode = feature.properties.citycode || '75056';
        const label = feature.properties.label || propertyAddress;

        const props = await getCadastreParcelle(lon, lat);
        if (props) {
          const surf = props.contenance || 720;
          setCadastreData({
            normalizedAddress: label,
            commune: props.code_insee || citycode,
            section: props.section || 'AB',
            numero: props.numero || '0051',
            surface: surf,
            estimatedTax: Math.round(surf * 12.8),
          });
          showToast('Parcelle cadastrale identifiée via Géoplateforme IGN.');
        } else {
          setCadastreData((prev) => ({ ...prev, normalizedAddress: label, commune: citycode }));
          showToast('Adresse géolocalisée via BAN.');
        }
      }
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoadingCadastre(false);
    }
  };

  const handleSyncSandbox = () => {
    setSyncingDsp2(true);
    setTimeout(() => {
      setSyncingDsp2(false);
      const todayStr = new Date().toLocaleDateString('fr-FR');
      setOperations((prev) => [
        {
          id: 'op-' + Date.now(),
          date: todayStr,
          merchant: 'ANTS TIMBRE FISCAL',
          subLabel: 'CB ANTS.GOUV.FR RENOUVELLEMENT PASSEPORT',
          qualification: 'Taxe administrative officielle',
          amount: -86.0,
          matchedDocTitle: 'Passeport Biométrique',
        },
        ...prev,
      ]);
      showToast('Synchronisation Sandbox DSP2 effectuée.');
    }, 550);
  };

  const openLinkedDocument = (docTitle) => {
    const found = documents.find((d) => d.title === docTitle) || documents[0];
    if (found) onInspectDoc(found, 'watermark');
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight">Banque & Fiscalité</h1>
          <p className="text-sm text-[#6B5E5A] dark:text-[#FAF6F0]/65 mt-1">
            Rapprochement Open Banking, estimation d’impôt sur le revenu et cadastre foncier (API IGN).
          </p>
        </div>
        <button
          type="button"
          onClick={handleSyncSandbox}
          disabled={syncingDsp2}
          className="px-4 py-2.5 rounded-xl bg-[#5E2C27] hover:bg-[#4A211D] text-white text-xs font-semibold flex items-center gap-2 transition"
        >
          <RefreshCw size={14} className={syncingDsp2 ? 'animate-spin' : ''} />
          <span>Synchroniser Sandbox DSP2</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Carte 1 : Simulateur IR */}
        <div className="editorial-card bg-white dark:bg-[#1F1A18] rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                Barème progressif DGFIP
              </span>
              <h2 className="text-lg font-semibold mt-0.5">Simulation Impôt sur le Revenu</h2>
            </div>
            <div className="w-8 h-8 rounded-lg border border-[#E6DFD5] dark:border-[#362E2B] flex items-center justify-center text-[#5E2C27]">
              <BadgeEuro size={16} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">Revenu net imposable (€)</label>
              <input
                type="number"
                value={taxableIncome}
                onChange={(e) => setTaxableIncome(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] font-mono text-sm font-medium focus:outline-none focus:border-[#5E2C27]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold">Nombre de parts fiscales</label>
              <select
                value={fiscalParts}
                onChange={(e) => setFiscalParts(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-sm font-medium focus:outline-none focus:border-[#5E2C27]"
              >
                <option value={1}>1 part (Célibataire)</option>
                <option value={1.5}>1.5 part (Parent isolé)</option>
                <option value={2}>2 parts (Couple sans enfant)</option>
                <option value={2.5}>2.5 parts (Couple + 1 enfant)</option>
                <option value={3}>3 parts (Couple + 2 enfants)</option>
              </select>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] flex items-center justify-between">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                Impôt annuel estimé
              </span>
              <div className="font-mono text-2xl font-semibold text-[#5E2C27] dark:text-[#D07A6E] mt-0.5">
                {taxCalculation.totalTax} €
              </div>
            </div>
            <div className="text-right">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                Taux moyen
              </span>
              <div className="font-mono text-sm font-bold mt-1">{taxCalculation.averageRate} %</div>
            </div>
          </div>
        </div>

        {/* Carte 2 : Cadastre IGN */}
        <div className="editorial-card bg-white dark:bg-[#1F1A18] rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
                Cadastre IGN & Géocodage (Axios)
              </span>
              <h2 className="text-lg font-semibold mt-0.5">Patrimoine Immobilier & Taxe Foncière</h2>
            </div>
            <div className="w-8 h-8 rounded-lg border border-[#E6DFD5] dark:border-[#362E2B] flex items-center justify-center text-[#5E2C27]">
              <MapPin size={16} />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              placeholder="Adresse postale du bien..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-sm font-medium focus:outline-none focus:border-[#5E2C27]"
            />
            <button
              type="button"
              onClick={handleIdentifyProperty}
              disabled={loadingCadastre}
              className="px-4 py-2.5 rounded-xl bg-[#5E2C27] hover:bg-[#4A211D] text-white text-xs font-semibold shrink-0 transition"
            >
              {loadingCadastre ? 'Recherche…' : 'Identifier'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] space-y-3">
            <div>
              <div className="text-xs font-bold">{cadastreData.normalizedAddress}</div>
              <div className="font-mono text-[11px] text-[#6B5E5A] mt-0.5">
                Commune {cadastreData.commune} • Section {cadastreData.section} • N° {cadastreData.numero} ({cadastreData.surface} m²)
              </div>
            </div>
            <div className="pt-2.5 border-t border-[#E6DFD5] dark:border-[#362E2B] flex items-center justify-between">
              <span className="text-xs text-[#6B5E5A]">Taxe foncière annuelle estimée :</span>
              <span className="font-mono text-sm font-bold text-[#7A352E] dark:text-[#D07A6E]">
                ~{cadastreData.estimatedTax} € / an
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tableau DSP2 */}
      <div className="editorial-card bg-white dark:bg-[#1F1A18] rounded-2xl border border-[#E6DFD5] dark:border-[#362E2B] overflow-hidden">
        <div className="p-6 sm:px-7 border-b border-[#E6DFD5] dark:border-[#362E2B] flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C7E7A]">
              Flux Open Banking DSP2 • {userConfig.name}
            </span>
            <h2 className="text-lg font-semibold mt-0.5">Opérations fiscales & charges détectées</h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] text-[11px] font-medium text-[#5E6B47]">
            Connecté (Sandbox Mock FR)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6DFD5] dark:border-[#362E2B] text-[11px] uppercase tracking-wider text-[#8C7E7A]">
                <th className="py-3.5 px-6 sm:px-7 font-semibold">Date</th>
                <th className="py-3.5 px-4 font-semibold">Libellé bancaire</th>
                <th className="py-3.5 px-4 font-semibold">Qualification fiscale</th>
                <th className="py-3.5 px-4 font-semibold text-right">Montant</th>
                <th className="py-3.5 px-6 sm:px-7 font-semibold text-right">Justificatif associé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DFD5]/70 dark:divide-[#362E2B] text-xs">
              {operations.map((op) => (
                <tr key={op.id} className="hover:bg-[#FAF6F0]/60 dark:hover:bg-[#282220]/50 transition">
                  <td className="py-4 px-6 sm:px-7 font-mono text-[#6B5E5A] whitespace-nowrap">{op.date}</td>
                  <td className="py-4 px-4">
                    <div className="font-semibold">{op.merchant}</div>
                    <div className="font-mono text-[10px] text-[#8C7E7A] mt-0.5">{op.subLabel}</div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-block px-3 py-1 rounded-lg bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] font-medium">
                      {op.qualification}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right font-mono font-bold text-[#7A352E] dark:text-[#D07A6E] whitespace-nowrap">
                    {op.amount.toFixed(2)} €
                  </td>
                  <td className="py-4 px-6 sm:px-7 text-right">
                    <button
                      type="button"
                      onClick={() => openLinkedDocument(op.matchedDocTitle)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF6F0] dark:bg-[#282220] border border-[#E6DFD5] dark:border-[#362E2B] hover:border-[#5E2C27] font-medium transition"
                    >
                      <span>{op.matchedDocTitle} ↗</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}