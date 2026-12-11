import { configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import countriesReducer from '../features/countries/countriesSlice';
import favouritesReducer, {
  favouritesPersistenceMiddleware,
} from '../features/favourites/favouritesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    countries: countriesReducer,
    favourites: favouritesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(favouritesPersistenceMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
