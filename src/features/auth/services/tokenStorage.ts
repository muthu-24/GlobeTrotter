import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'globetrotter_access_token';
const REFRESH_TOKEN_KEY = 'globetrotter_refresh_token';

async function canUseSecureStore(): Promise<boolean> {
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

export async function saveAuthTokens(
  accessToken: string,
  refreshToken: string
): Promise<void> {
  const available = await canUseSecureStore();
  if (!available) {
    console.log('[Auth] SecureStore unavailable, skipping saveAuthTokens');
    return;
  }

  console.log('[Auth] Saving auth tokens to SecureStore', {
    hasAccessToken: Boolean(accessToken),
    hasRefreshToken: Boolean(refreshToken),
  });

  // Write sequentially so Android KeyStore initialization cannot race on first login.
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  }

  console.log('[Auth] Saved auth tokens to SecureStore');
}

export async function getAccessToken(): Promise<string | null> {
  if (!(await canUseSecureStore())) {
    return null;
  }

  try {
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function clearAuthTokens(): Promise<void> {
  if (!(await canUseSecureStore())) {
    return;
  }

  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}
