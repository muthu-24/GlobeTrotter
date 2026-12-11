import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { CountriesState, Country, RegionFilter } from '../../types/country';
import {
  CountriesPage,
  deduplicateCountriesByCca2,
  fetchCountriesPage,
} from './services/countriesService';

const initialState: CountriesState = {
  allCountries: [],
  displayedCountries: [],
  totalFilteredCount: 0,
  nextOffset: 0,
  hasMore: false,
  searchQuery: '',
  selectedRegion: 'All',
  isLoading: false,
  isRefreshing: false,
  isLoadingMore: false,
  loadMoreError: null,
  error: null,
  catalogRequestId: null,
  loadMoreRequestId: null,
};

function applyFilter(
  allCountries: Country[],
  searchQuery: string,
  selectedRegion: RegionFilter
): Pick<CountriesState, 'displayedCountries' | 'totalFilteredCount'> {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const uniqueCountries = deduplicateCountriesByCca2(allCountries);
  const displayedCountries = uniqueCountries.filter((country) => {
    const matchesRegion =
      selectedRegion === 'All' || country.region === selectedRegion;

    return (
      matchesRegion &&
      (!normalizedQuery ||
        country.name.toLowerCase().includes(normalizedQuery) ||
        country.officialName.toLowerCase().includes(normalizedQuery) ||
        country.capital.toLowerCase().includes(normalizedQuery))
    );
  });

  return {
    displayedCountries,
    totalFilteredCount: displayedCountries.length,
  };
}

function updateDerivedList(state: CountriesState): void {
  const result = applyFilter(
    state.allCountries,
    state.searchQuery,
    state.selectedRegion
  );
  state.displayedCountries = result.displayedCountries;
  state.totalFilteredCount = result.totalFilteredCount;
}

function replaceCountries(state: CountriesState, page: CountriesPage): void {
  state.allCountries = deduplicateCountriesByCca2(page.countries).sort(
    (a, b) => a.name.localeCompare(b.name)
  );
  state.nextOffset = page.nextOffset;
  state.hasMore = page.hasMore;
  updateDerivedList(state);
}

function appendCountries(state: CountriesState, page: CountriesPage): void {
  state.allCountries = deduplicateCountriesByCca2([
    ...state.allCountries,
    ...page.countries,
  ]).sort((a, b) => a.name.localeCompare(b.name));
  state.nextOffset = page.nextOffset;
  state.hasMore = page.hasMore;
  updateDerivedList(state);
}

type CountriesThunkConfig = {
  state: { countries: CountriesState };
  rejectValue: string;
};

export const fetchCountries = createAsyncThunk<
  CountriesPage,
  void,
  CountriesThunkConfig
>(
  'countries/fetchCountries',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCountriesPage(0);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load countries.';
      return rejectWithValue(message);
    }
  },
  {
    condition: (_, { getState }) => {
      const { isLoading, isRefreshing } = getState().countries;
      return !isLoading && !isRefreshing;
    },
  }
);

export const refreshCountries = createAsyncThunk<
  CountriesPage,
  void,
  CountriesThunkConfig
>(
  'countries/refreshCountries',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCountriesPage(0);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to refresh countries.';
      return rejectWithValue(message);
    }
  },
  {
    condition: (_, { getState }) => !getState().countries.isRefreshing,
  }
);

export const loadMoreCountries = createAsyncThunk<
  CountriesPage,
  void,
  CountriesThunkConfig
>(
  'countries/loadMoreCountries',
  async (_, { getState, rejectWithValue }) => {
    try {
      return await fetchCountriesPage(getState().countries.nextOffset);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load more countries.';
      return rejectWithValue(message);
    }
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
      updateDerivedList(state);
    },
    setSelectedRegion(state, action: PayloadAction<RegionFilter>) {
      state.selectedRegion = action.payload;
      updateDerivedList(state);
    },
    clearFilters(state) {
      state.searchQuery = '';
      state.selectedRegion = 'All';
      updateDerivedList(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCountries.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.loadMoreError = null;
        state.catalogRequestId = action.meta.requestId;
      })
      .addCase(fetchCountries.fulfilled, (state, action) => {
        if (state.catalogRequestId !== action.meta.requestId) {
          return;
        }

        state.isLoading = false;
        state.catalogRequestId = null;
        state.error = null;
        replaceCountries(state, action.payload);
      })
      .addCase(fetchCountries.rejected, (state, action) => {
        if (state.catalogRequestId !== action.meta.requestId) {
          return;
        }

        state.isLoading = false;
        state.catalogRequestId = null;
        state.error = action.payload ?? 'Unable to load countries.';
      })
      .addCase(refreshCountries.pending, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = true;
        state.isLoadingMore = false;
        state.loadMoreRequestId = null;
        state.catalogRequestId = action.meta.requestId;
        state.error = null;
        state.loadMoreError = null;
      })
      .addCase(refreshCountries.fulfilled, (state, action) => {
        if (state.catalogRequestId !== action.meta.requestId) {
          return;
        }

        state.isRefreshing = false;
        state.catalogRequestId = null;
        state.error = null;
        replaceCountries(state, action.payload);
      })
      .addCase(refreshCountries.rejected, (state, action) => {
        if (state.catalogRequestId !== action.meta.requestId) {
          return;
        }

        state.isRefreshing = false;
        state.catalogRequestId = null;
        state.error = action.payload ?? 'Unable to refresh countries.';
      })
      .addCase(loadMoreCountries.pending, (state, action) => {
        state.isLoadingMore = true;
        state.loadMoreError = null;
        state.loadMoreRequestId = action.meta.requestId;
      })
      .addCase(loadMoreCountries.fulfilled, (state, action) => {
        if (state.loadMoreRequestId !== action.meta.requestId) {
          return;
        }

        state.isLoadingMore = false;
        state.loadMoreRequestId = null;
        appendCountries(state, action.payload);
      })
      .addCase(loadMoreCountries.rejected, (state, action) => {
        if (state.loadMoreRequestId !== action.meta.requestId) {
          return;
        }

        state.isLoadingMore = false;
        state.loadMoreRequestId = null;
        state.loadMoreError =
          action.payload ?? 'Unable to load more countries.';
      });
  },
});

export const { setSearchQuery, setSelectedRegion, clearFilters } =
  countriesSlice.actions;
export default countriesSlice.reducer;
