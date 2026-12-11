import { configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import countriesReducer from '../features/countries/countriesSlice';
import favouritesReducer, {
  favouritesPersistenceMiddleware,
} from '../features/favourites/favouritesSlice';
import themeReducer, {
  themePersistenceMiddleware,
} from '../theme/themeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    countries: countriesReducer,
    favourites: favouritesReducer,
    theme: themeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(favouritesPersistenceMiddleware.middleware)
      .prepend(themePersistenceMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
