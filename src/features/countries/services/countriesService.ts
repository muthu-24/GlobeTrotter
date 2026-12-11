import {
  Country,
  RestCountriesV5Meta,
  RestCountriesV5Response,
  RestCountryV5ApiItem,
} from '../../../types/country';

const REST_COUNTRIES_V5_BASE_URL = 'https://api.restcountries.com/countries/v5';
const REST_COUNTRIES_V5_FIELDS =
  'names,codes,flag,region,subregion,capitals,population,area';
const REST_COUNTRIES_V5_PAGE_LIMIT = 100;
const REST_COUNTRIES_API_KEY =
  process.env.EXPO_PUBLIC_REST_COUNTRIES_API_KEY?.trim() || 'rc_live_demo';

function extractPrimaryCapital(item: RestCountryV5ApiItem): string {
  if (!Array.isArray(item.capitals) || item.capitals.length === 0) {
    return 'No capital';
  }

  const primary = item.capitals.find((cap) => cap?.primary && cap?.name?.trim());
  const firstNamed = item.capitals.find((cap) => cap?.name?.trim());
  return primary?.name?.trim() || firstNamed?.name?.trim() || 'No capital';
}

function extractAreaKilometers(area: RestCountryV5ApiItem['area']): number {
  if (typeof area === 'number') {
    return area;
  }
  if (area && typeof area.kilometers === 'number') {
    return area.kilometers;
  }
  return 0;
}

function normalizeCountry(item: RestCountryV5ApiItem): Country {
  const commonName = item.names?.common?.trim() || 'Unknown';
  const officialName = item.names?.official?.trim() || commonName;

  return {
    cca2: (item.codes?.alpha_2 ?? '').trim().toUpperCase(),
    name: commonName,
    officialName,
    flagUrl: item.flag?.url_png || item.flag?.url_svg || '',
    flagAlt: '',
    region: item.region?.trim() || 'Other',
    subregion: item.subregion?.trim() || '',
    capital: extractPrimaryCapital(item),
    population: typeof item.population === 'number' ? item.population : 0,
    area: extractAreaKilometers(item.area),
  };
}

export function deduplicateCountriesByCca2(countries: Country[]): Country[] {
  const seen = new Set<string>();
  const unique: Country[] = [];

  for (const country of countries) {
    if (!country.cca2 || seen.has(country.cca2)) {
      continue;
    }
    seen.add(country.cca2);
    unique.push(country);
  }

  return unique;
}

function buildCountriesPageUrl(offset: number): string {
  const params = new URLSearchParams({
    response_fields: REST_COUNTRIES_V5_FIELDS,
    limit: String(REST_COUNTRIES_V5_PAGE_LIMIT),
    offset: String(offset),
  });
  return `${REST_COUNTRIES_V5_BASE_URL}?${params.toString()}`;
}

const MAX_V5_PAGES = 300;

async function fetchCountriesPage(offset: number): Promise<{
  items: RestCountryV5ApiItem[];
  meta: RestCountriesV5Meta | undefined;
}> {
  const url = buildCountriesPageUrl(offset);
  const hasAuthHeader = Boolean(REST_COUNTRIES_API_KEY);
  console.log('[Countries] Fetching countries v5 page', {
    url,
    offset,
    hasAuthHeader,
  });

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${REST_COUNTRIES_API_KEY}`,
        Accept: 'application/json',
      },
    });
  } catch (err) {
    console.log('[Countries] Network error while fetching countries', {
      error: err instanceof Error ? err.message : String(err),
    });
    throw err;
  }

  let payload: RestCountriesV5Response;
  try {
    payload = (await response.json()) as RestCountriesV5Response;
  } catch (err) {
    console.log('[Countries] Failed to parse response as JSON', {
      status: response.status,
      error: err instanceof Error ? err.message : String(err),
    });
    throw new Error('Received invalid JSON from the countries service.');
  }

  if (!response.ok) {
    const apiError = payload?.errors?.[0];
    console.log('[Countries] API v5 request failed', {
      status: response.status,
      code: apiError?.code,
      detail: apiError?.detail || apiError?.title,
    });
    throw new Error(
      apiError?.detail ||
        apiError?.title ||
        'Unable to load countries right now. Please try again.'
    );
  }

  const objects = payload?.data?.objects;
  if (!Array.isArray(objects)) {
    throw new Error('Received an unexpected response from the countries service.');
  }

  const meta = payload?.data?.meta;
  console.log('[Countries] API v5 page received', {
    status: response.status,
    objectsLength: objects.length,
    meta: meta
      ? {
          total: meta.total,
          count: meta.count,
          limit: meta.limit,
          offset: meta.offset,
          more: meta.more,
        }
      : null,
  });

  return {
    items: objects,
    meta,
  };
}

export async function fetchAllCountries(): Promise<Country[]> {
  const rawItems: RestCountryV5ApiItem[] = [];
  let offset = 0;
  let pageCount = 0;

  while (pageCount < MAX_V5_PAGES) {
    pageCount += 1;
    const { items, meta } = await fetchCountriesPage(offset);
    rawItems.push(...items);

    const receivedCount = items.length;
    if (receivedCount === 0) {
      break;
    }

    const currentOffset =
      typeof meta?.offset === 'number' ? meta.offset : offset;
    const step =
      typeof meta?.count === 'number' && meta.count > 0
        ? meta.count
        : receivedCount;
    offset = currentOffset + step;

    const hasMorePages =
      typeof meta?.more === 'boolean'
        ? meta.more
        : typeof meta?.total === 'number'
          ? offset < meta.total
          : receivedCount >= (meta?.limit ?? REST_COUNTRIES_V5_PAGE_LIMIT);

    if (!hasMorePages) {
      break;
    }
  }

  const normalized = rawItems
    .filter((item) => Boolean(item?.codes?.alpha_2 && item?.names?.common))
    .map(normalizeCountry);

  const uniqueCountries = deduplicateCountriesByCca2(normalized);

  console.log('[Countries] Countries v5 processed', {
    pagesFetched: pageCount,
    rawCount: rawItems.length,
    normalizedCount: normalized.length,
    uniqueCount: uniqueCountries.length,
  });

  return uniqueCountries.sort((a, b) => a.name.localeCompare(b.name));
}
