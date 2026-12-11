export type RegionFilter =
  | 'All'
  | 'Africa'
  | 'Americas'
  | 'Asia'
  | 'Europe'
  | 'Oceania';

export const REGION_FILTERS: readonly RegionFilter[] = [
  'All',
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
];

export interface CountryCurrency {
  code: string;
  name: string;
  symbol: string;
}

export interface CountryDetails extends Country {
  cca3: string;
  flagEmoji: string;
  currencies: CountryCurrency[];
  languages: string[];
  timezones: string[];
  borders: string[];
  callingCodes: string[];
}

export interface RestCountryV5Capital {
  name?: string;
  primary?: boolean;
}

export interface RestCountryV5Currency {
  code?: string;
  name?: string;
  symbol?: string;
}

export interface RestCountryV5Language {
  name?: string;
  bcp47?: string;
}

export interface RestCountryV5ApiItem {
  names?: {
    common?: string;
    official?: string;
  };
  codes?: {
    alpha_2?: string;
    alpha_3?: string;
  };
  flag?: {
    emoji?: string;
    url_png?: string;
    url_svg?: string;
  };
  region?: string;
  subregion?: string;
  capitals?: RestCountryV5Capital[];
  population?: number;
  area?:
    | number
    | {
        kilometers?: number;
        miles?: number;
      };
  currencies?: RestCountryV5Currency[];
  languages?: RestCountryV5Language[];
  timezones?: string[];
  borders?: string[];
  calling_codes?: string[];
}

export interface RestCountriesV5Meta {
  total?: number;
  count?: number;
  limit?: number;
  offset?: number;
  more?: boolean;
  request_id?: string;
}

export interface RestCountriesV5Response {
  data?: {
    objects?: RestCountryV5ApiItem[];
    object?: RestCountryV5ApiItem;
    meta?: RestCountriesV5Meta;
  };
  errors?: Array<{
    code?: string;
    title?: string;
    detail?: string;
  }>;
}

export interface Country {
  cca2: string;
  name: string;
  officialName: string;
  flagUrl: string;
  flagAlt: string;
  region: string;
  subregion: string;
  capital: string;
  population: number;
  area: number;
}

export interface CountriesState {
  allCountries: Country[];
  displayedCountries: Country[];
  totalFilteredCount: number;
  nextOffset: number;
  hasMore: boolean;
  searchQuery: string;
  selectedRegion: RegionFilter;
  isLoading: boolean;
  isRefreshing: boolean;
  isLoadingMore: boolean;
  loadMoreError: string | null;
  error: string | null;
  catalogRequestId: string | null;
  loadMoreRequestId: string | null;
}
