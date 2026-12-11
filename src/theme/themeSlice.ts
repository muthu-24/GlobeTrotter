import {
  createAsyncThunk,
  createListenerMiddleware,
  createSlice,
  isAnyOf,
  PayloadAction,
} from '@reduxjs/toolkit';

import {
  loadThemeFromStorage,
  saveThemeToStorage,
  ThemeMode,
} from './themeStorage';

export interface ThemeState {
  mode: ThemeMode;
  isRestoring: boolean;
  hasRestored: boolean;
  error: string | null;
}

const initialState: ThemeState = {
  mode: 'light',
  isRestoring: true,
  hasRestored: false,
  error: null,
};

export const restoreTheme = createAsyncThunk<
  ThemeMode | null,
  void,
  { rejectValue: string }
>('theme/restoreTheme', async (_, { rejectWithValue }) => {
  try {
    return await loadThemeFromStorage();
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to restore theme preference.';
    console.warn('[Theme] Failed to restore theme', { message });
    return rejectWithValue(message);
  }
});

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
      state.error = null;
    },
    toggleThemeMode(state) {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
      state.error = null;
    },
    setThemeError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreTheme.pending, (state) => {
        state.isRestoring = true;
        state.error = null;
      })
      .addCase(restoreTheme.fulfilled, (state, action) => {
        state.isRestoring = false;
        state.hasRestored = true;
        if (action.payload) {
          state.mode = action.payload;
        }
      })
      .addCase(restoreTheme.rejected, (state, action) => {
        state.isRestoring = false;
        state.hasRestored = true;
        state.error = action.payload ?? 'Unable to restore theme preference.';
      });
  },
});

export const { setThemeMode, toggleThemeMode, setThemeError } =
  themeSlice.actions;

export const themePersistenceMiddleware = createListenerMiddleware();

themePersistenceMiddleware.startListening({
  matcher: isAnyOf(setThemeMode, toggleThemeMode),
  effect: async (_, listenerApi) => {
    const state = listenerApi.getState() as { theme: ThemeState };
    try {
      await saveThemeToStorage(state.theme.mode);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to save theme preference.';
      console.warn('[Theme] Failed to persist theme', { message });
      listenerApi.dispatch(setThemeError(message));
    }
  },
});

export default themeSlice.reducer;
