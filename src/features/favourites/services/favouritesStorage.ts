import AsyncStorage from '@react-native-async-storage/async-storage';

import { Country } from '../../../types/country';

const FAVOURITES_STORAGE_KEY = 'globetrotter_favourites_v1';

function isValidStoredCountry(item: unknown): item is Country {
  if (!item || typeof item !== 'object') {
    return false;
  }

  const candidate = item as Partial<Country>;
  return (
    typeof candidate.cca2 === 'string' &&
    candidate.cca2.trim().length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0
  );
}

function normalizeStoredCountry(country: Country): Country {
  return {
    cca2: country.cca2.trim().toUpperCase(),
    name: country.name.trim(),
    officialName: country.officialName?.trim() || country.name.trim(),
    flagUrl: typeof country.flagUrl === 'string' ? country.flagUrl : '',
    flagAlt: typeof country.flagAlt === 'string' ? country.flagAlt : '',
    region: country.region?.trim() || 'Other',
    subregion: country.subregion?.trim() || '',
    capital: country.capital?.trim() || 'No capital',
    population: typeof country.population === 'number' ? country.population : 0,
    area: typeof country.area === 'number' ? country.area : 0,
  };
}

export async function loadFavouritesFromStorage(): Promise<Country[]> {
  const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.warn('[Favourites] Stored favourites JSON was invalid, resetting.', {
      error: err instanceof Error ? err.message : String(err),
    });
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  const seen = new Set<string>();
  const valid: Country[] = [];

  for (const entry of parsed) {
    if (!isValidStoredCountry(entry)) {
      continue;
    }
    const normalized = normalizeStoredCountry(entry);
    if (seen.has(normalized.cca2)) {
      continue;
    }
    seen.add(normalized.cca2);
    valid.push(normalized);
  }

  return valid;
}

export async function saveFavouritesToStorage(
  countries: Country[]
): Promise<void> {
  await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(countries));
}
