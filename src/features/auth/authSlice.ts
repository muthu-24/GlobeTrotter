import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { AuthState, AuthUser, LoginCredentials } from '../../types/auth';
import { fetchCurrentUser, loginWithDummyJson } from './services/authService';
import {
  clearAuthTokens,
  getAccessToken,
  saveAuthTokens,
} from './services/tokenStorage';

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isRestoringSession: true,
  isLoading: false,
  error: null,
};

export const loginUser = createAsyncThunk<
  { user: AuthUser; accessToken: string },
  LoginCredentials,
  { rejectValue: string }
>('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const response = await loginWithDummyJson(credentials);
    await saveAuthTokens(response.accessToken, response.refreshToken);

    const user: AuthUser = {
      id: response.id,
      username: response.username,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      gender: response.gender,
      image: response.image,
    };

    return {
      user,
      accessToken: response.accessToken,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to sign in right now.';
    return rejectWithValue(message);
  }
});

export const restoreSession = createAsyncThunk<
  { user: AuthUser; accessToken: string } | null
>('auth/restoreSession', async () => {
  const token = await getAccessToken();
  if (!token) {
    return null;
  }

  try {
    const user = await fetchCurrentUser(token);
    return { user, accessToken: token };
  } catch {
    await clearAuthTokens();
    return null;
  }
});

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await clearAuthTokens();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to sign out right now. Please try again.';
      return rejectWithValue(message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        console.log('[Auth] loginUser.pending', {
          isAuthenticated: state.isAuthenticated,
          isLoading: state.isLoading,
          isRestoringSession: state.isRestoringSession,
        });
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.error = null;
        console.log('[Auth] loginUser.fulfilled', {
          isAuthenticated: state.isAuthenticated,
          isLoading: state.isLoading,
          isRestoringSession: state.isRestoringSession,
          username: state.user.username,
        });
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.error = action.payload ?? 'Check your username and password.';
        console.log('[Auth] loginUser.rejected', {
          isAuthenticated: state.isAuthenticated,
          isLoading: state.isLoading,
          isRestoringSession: state.isRestoringSession,
          error: state.error,
        });
      })
      .addCase(restoreSession.pending, (state) => {
        state.isRestoringSession = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isRestoringSession = false;
        if (action.payload) {
          state.isAuthenticated = true;
          state.user = action.payload.user;
          state.accessToken = action.payload.accessToken;
        } else {
          state.isAuthenticated = false;
          state.user = null;
          state.accessToken = null;
        }
        console.log('[Auth] restoreSession.fulfilled', {
          isAuthenticated: state.isAuthenticated,
          isLoading: state.isLoading,
          isRestoringSession: state.isRestoringSession,
        });
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isRestoringSession = false;
        state.isAuthenticated = false;
        state.user = null;
        state.accessToken = null;
        console.log('[Auth] restoreSession.rejected', {
          isAuthenticated: state.isAuthenticated,
          isLoading: state.isLoading,
          isRestoringSession: state.isRestoringSession,
        });
      })
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          action.payload ?? 'Unable to sign out right now. Please try again.';
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
