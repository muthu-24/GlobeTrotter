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

export interface RestCountryV5Capital {
  name?: string;
  primary?: boolean;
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
  hasMore: boolean;
  searchQuery: string;
  selectedRegion: RegionFilter;
  visibleCount: number;
  filterVersion: number;
  isLoading: boolean;
  isRefreshing: boolean;
  isLoadingMore: boolean;
  error: string | null;
}
