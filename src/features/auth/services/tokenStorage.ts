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
  if (!(await canUseSecureStore())) {
    return;
  }

  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
  ]);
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

  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}
