import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { CountriesState, Country, RegionFilter } from '../../types/country';
import {
  deduplicateCountriesByCca2,
  fetchAllCountries,
} from './services/countriesService';

export const COUNTRIES_PAGE_SIZE = 15;

const initialState: CountriesState = {
  allCountries: [],
  displayedCountries: [],
  totalFilteredCount: 0,
  hasMore: false,
  searchQuery: '',
  selectedRegion: 'All',
  visibleCount: COUNTRIES_PAGE_SIZE,
  filterVersion: 0,
  isLoading: false,
  isRefreshing: false,
  isLoadingMore: false,
  error: null,
};

function applyFilterAndSlice(
  allCountries: Country[],
  searchQuery: string,
  selectedRegion: RegionFilter,
  visibleCount: number
): Pick<
  CountriesState,
  'displayedCountries' | 'totalFilteredCount' | 'hasMore'
> {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = allCountries.filter((country) => {
    const matchesRegion =
      selectedRegion === 'All' || country.region === selectedRegion;

    if (!matchesRegion) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      country.name.toLowerCase().includes(normalizedQuery) ||
      country.officialName.toLowerCase().includes(normalizedQuery) ||
      country.capital.toLowerCase().includes(normalizedQuery)
    );
  });

  const uniqueFiltered = deduplicateCountriesByCca2(filtered);
  const sliced = uniqueFiltered.slice(0, visibleCount);

  return {
    displayedCountries: sliced,
    totalFilteredCount: uniqueFiltered.length,
    hasMore: sliced.length < uniqueFiltered.length,
  };
}

function updateDerivedList(state: CountriesState): void {
  const result = applyFilterAndSlice(
    state.allCountries,
    state.searchQuery,
    state.selectedRegion,
    state.visibleCount
  );
  state.displayedCountries = result.displayedCountries;
  state.totalFilteredCount = result.totalFilteredCount;
  state.hasMore = result.hasMore;
}

export const fetchCountries = createAsyncThunk<
  Country[],
  void,
  { rejectValue: string }
>('countries/fetchCountries', async (_, { rejectWithValue }) => {
  try {
    return await fetchAllCountries();
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to load countries.';
    return rejectWithValue(message);
  }
});

export const refreshCountries = createAsyncThunk<
  Country[],
  void,
  { rejectValue: string }
>('countries/refreshCountries', async (_, { rejectWithValue }) => {
  try {
    return await fetchAllCountries();
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to refresh countries.';
    return rejectWithValue(message);
  }
});

export const loadMoreCountries = createAsyncThunk<
  number,
  void,
  { state: { countries: CountriesState } }
>(
  'countries/loadMoreCountries',
  async (_, { getState }) => {
    const { filterVersion } = getState().countries;
    await new Promise((resolve) => setTimeout(resolve, 250));
    return filterVersion;
  },
  {
    condition: (_, { getState }) => {
      const { isLoading, isRefreshing, isLoadingMore, hasMore } =
        getState().countries;
      return !isLoading && !isRefreshing && !isLoadingMore && hasMore;
    },
  }
);

const countriesSlice = createSlice({
  name: 'countries',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
      state.visibleCount = COUNTRIES_PAGE_SIZE;
      state.isLoadingMore = false;
      state.filterVersion += 1;
      updateDerivedList(state);
    },
    setSelectedRegion(state, action: PayloadAction<RegionFilter>) {
      state.selectedRegion = action.payload;
      state.visibleCount = COUNTRIES_PAGE_SIZE;
      state.isLoadingMore = false;
      state.filterVersion += 1;
      updateDerivedList(state);
    },
    clearFilters(state) {
      state.searchQuery = '';
      state.selectedRegion = 'All';
      state.visibleCount = COUNTRIES_PAGE_SIZE;
      state.isLoadingMore = false;
      state.filterVersion += 1;
      updateDerivedList(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCountries.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        console.log('[Countries] fetchCountries.pending', {
          isLoading: state.isLoading,
          error: state.error,
          allCountriesCount: state.allCountries.length,
          displayedCount: state.displayedCountries.length,
        });
      })
      .addCase(fetchCountries.fulfilled, (state, action) => {
        state.isLoading = false;
        state.error = null;
        state.allCountries = action.payload;
        state.visibleCount = COUNTRIES_PAGE_SIZE;
        state.isLoadingMore = false;
        state.filterVersion += 1;
        updateDerivedList(state);
        console.log('[Countries] fetchCountries.fulfilled', {
          isLoading: state.isLoading,
          error: state.error,
          allCountriesCount: state.allCountries.length,
          totalFilteredCount: state.totalFilteredCount,
          displayedCount: state.displayedCountries.length,
        });
      })
      .addCase(fetchCountries.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Unable to load countries.';
        console.log('[Countries] fetchCountries.rejected', {
          isLoading: state.isLoading,
          error: state.error,
          allCountriesCount: state.allCountries.length,
          displayedCount: state.displayedCountries.length,
        });
      })
      .addCase(refreshCountries.pending, (state) => {
        state.isRefreshing = true;
        state.isLoadingMore = false;
        state.error = null;
      })
      .addCase(refreshCountries.fulfilled, (state, action) => {
        state.isRefreshing = false;
        state.error = null;
        state.allCountries = action.payload;
        state.visibleCount = COUNTRIES_PAGE_SIZE;
        state.isLoadingMore = false;
        state.filterVersion += 1;
        updateDerivedList(state);
      })
      .addCase(refreshCountries.rejected, (state, action) => {
        state.isRefreshing = false;
        state.error = action.payload ?? 'Unable to refresh countries.';
      })
      .addCase(loadMoreCountries.pending, (state) => {
        state.isLoadingMore = true;
      })
      .addCase(loadMoreCountries.fulfilled, (state, action) => {
        state.isLoadingMore = false;
        if (action.payload !== state.filterVersion) {
          return;
        }
        state.visibleCount += COUNTRIES_PAGE_SIZE;
        updateDerivedList(state);
      })
      .addCase(loadMoreCountries.rejected, (state) => {
        state.isLoadingMore = false;
      });
  },
});

export const { setSearchQuery, setSelectedRegion, clearFilters } =
  countriesSlice.actions;
export default countriesSlice.reducer;
