import {
  createAsyncThunk,
  createListenerMiddleware,
  createSlice,
  isAnyOf,
  PayloadAction,
} from '@reduxjs/toolkit';

import { Country } from '../../types/country';
import {
  loadFavouritesFromStorage,
  saveFavouritesToStorage,
} from './services/favouritesStorage';

export interface FavouritesState {
  items: Country[];
  ids: string[];
  isRestoring: boolean;
  hasRestored: boolean;
  error: string | null;
}

const initialState: FavouritesState = {
  items: [],
  ids: [],
  isRestoring: true,
  hasRestored: false,
  error: null,
};

function normalizeCca2(cca2: string): string {
  return cca2.trim().toUpperCase();
}

function addUniqueCountry(state: FavouritesState, country: Country): void {
  const code = normalizeCca2(country.cca2);
  if (!code || state.ids.includes(code)) {
    return;
  }

  state.ids.push(code);
  state.items.push({
    ...country,
    cca2: code,
  });
}

function removeCountryByCode(state: FavouritesState, cca2: string): void {
  const code = normalizeCca2(cca2);
  if (!code || !state.ids.includes(code)) {
    return;
  }

  state.ids = state.ids.filter((id) => id !== code);
  state.items = state.items.filter((item) => item.cca2 !== code);
}

export const restoreFavourites = createAsyncThunk<
  Country[],
  void,
  { rejectValue: string }
>('favourites/restoreFavourites', async (_, { rejectWithValue }) => {
  try {
    return await loadFavouritesFromStorage();
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to restore saved favourites.';
    console.warn('[Favourites] Failed to restore favourites', { message });
    return rejectWithValue(message);
  }
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite(state, action: PayloadAction<Country>) {
      state.error = null;
      addUniqueCountry(state, action.payload);
    },
    removeFavourite(state, action: PayloadAction<string>) {
      state.error = null;
      removeCountryByCode(state, action.payload);
    },
    toggleFavourite(state, action: PayloadAction<Country>) {
      state.error = null;
      const code = normalizeCca2(action.payload.cca2);
      if (!code) {
        return;
      }

      if (state.ids.includes(code)) {
        removeCountryByCode(state, code);
      } else {
        addUniqueCountry(state, action.payload);
      }
    },
    setFavouritesError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreFavourites.pending, (state) => {
        state.isRestoring = true;
        state.error = null;
      })
      .addCase(restoreFavourites.fulfilled, (state, action) => {
        state.isRestoring = false;
        state.hasRestored = true;
        state.error = null;

        // Preserve any favourites toggled before restoration completed without duplicates.
        const existingItems = state.items;
        state.items = [];
        state.ids = [];

        for (const country of action.payload) {
          addUniqueCountry(state, country);
        }
        for (const country of existingItems) {
          addUniqueCountry(state, country);
        }
      })
      .addCase(restoreFavourites.rejected, (state, action) => {
        state.isRestoring = false;
        state.hasRestored = true;
        state.error = action.payload ?? 'Unable to restore saved favourites.';
      });
  },
});

export const {
  addFavourite,
  removeFavourite,
  toggleFavourite,
  setFavouritesError,
} = favouritesSlice.actions;

export const favouritesPersistenceMiddleware = createListenerMiddleware();

favouritesPersistenceMiddleware.startListening({
  matcher: isAnyOf(addFavourite, removeFavourite, toggleFavourite),
  effect: async (_, listenerApi) => {
    const state = listenerApi.getState() as { favourites: FavouritesState };
    try {
      await saveFavouritesToStorage(state.favourites.items);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to save favourites to device storage.';
      console.warn('[Favourites] Failed to persist favourites', { message });
      listenerApi.dispatch(setFavouritesError(message));
    }
  },
});

export default favouritesSlice.reducer;
