import axios from 'axios';

// 1. API Recherche Entreprises (DINUM / INSEE)
export async function searchOfficialCompanies(query) {
  if (!query || query.trim().length < 3) return [];
  try {
    const response = await axios.get('https://recherche-entreprises.api.gouv.fr/search', {
      params: { q: query.trim(), per_page: 5 },
    });
    return response.data.results || [];
  } catch (error) {
    console.error('Erreur API Recherche Entreprises :', error);
    throw new Error("Impossible de contacter l'annuaire officiel des entreprises.");
  }
}

// 2. API Géoplateforme BAN / IGN
export async function searchAddressBAN(addressQuery) {
  if (!addressQuery || addressQuery.trim().length < 3) return null;
  try {
    const response = await axios.get('https://data.geopf.fr/geocodage/search/', {
      params: { q: addressQuery.trim(), limit: 1 },
    });
    const features = response.data.features || [];
    return features.length > 0 ? features[0] : null;
  } catch (error) {
    console.error('Erreur API Géoplateforme BAN :', error);
    throw new Error("Impossible de géolocaliser cette adresse.");
  }
}

// 3. API Cadastre IGN
export async function getCadastreParcelle(lon, lat) {
  try {
    const geom = JSON.stringify({ type: 'Point', coordinates: [lon, lat] });
    const response = await axios.get('https://apicarto.ign.fr/api/cadastre/parcelle', {
      params: { geom },
    });
    const features = response.data.features || [];
    return features.length > 0 ? features[0].properties : null;
  } catch (error) {
    console.error('Erreur API Cadastre IGN :', error);
    return null;
  }
}

// 4. API Annuaire Service Public (remplace l'ancienne API Établissements Publics)
export async function getPublicEstablishments(citycode) {
  try {
    const response = await axios.get(
      'https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records',
      { params: { where: `code_insee_commune="${citycode}"`, limit: 6 } }
    );
    return (response.data.results || []).map((item) => ({
      properties: {
        nom: item.nom,
        adresses: [{ lignes: [item.adresse ? JSON.parse(item.adresse)[0]?.nom_commune : ''] }],
        telephone: item.telephone ? JSON.parse(item.telephone)[0]?.valeur : 'Accueil sur place',
        url: item.url_service_public
      }
    }));
  } catch (error) {
    console.error('Erreur API Annuaire Service Public :', error);
    throw new Error("Impossible de charger les établissements publics de cette commune.");
  }
}


//https://service-public.gouv.fr(adresse, "Saint-Etienne").