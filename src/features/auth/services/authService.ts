import {
  AuthUser,
  LoginCredentials,
  LoginResponse,
  RegisterPayload,
  RegisterResult,
} from '../../../types/auth';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com';

interface DummyJsonErrorBody {
  message?: string;
}

export async function loginWithDummyJson(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  console.log('[Auth] DummyJSON login request started', {
    username: credentials.username.trim(),
  });

  let response: Response;
  let data: LoginResponse & DummyJsonErrorBody;

  try {
    response = await fetch(`${DUMMYJSON_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: credentials.username.trim(),
        password: credentials.password,
        expiresInMins: 60,
      }),
    });

    data = (await response.json()) as LoginResponse & DummyJsonErrorBody;
  } catch (err) {
    console.log('[Auth] DummyJSON login API failed', {
      error: err instanceof Error ? err.message : 'Network or parse error',
    });
    throw err;
  }

  if (!response.ok) {
    console.log('[Auth] DummyJSON login API failed', {
      status: response.status,
      message: data.message,
    });
    throw new Error(
      data.message || 'Check your username and password and try again.'
    );
  }

  if (!data.accessToken) {
    console.log('[Auth] DummyJSON login response missing access token', {
      status: response.status,
    });
    throw new Error('Authentication response did not include an access token.');
  }

  console.log('[Auth] DummyJSON login API succeeded', {
    status: response.status,
    userId: data.id,
    username: data.username,
    hasAccessToken: Boolean(data.accessToken),
  });

  return data;
}

export async function fetchCurrentUser(accessToken: string): Promise<AuthUser> {
  const response = await fetch(`${DUMMYJSON_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = (await response.json()) as AuthUser & DummyJsonErrorBody;

  if (!response.ok) {
    throw new Error(data.message || 'Session expired. Please sign in again.');
  }

  return data;
}

/**
 * Simulated registration because DummyJSON does not persist newly created
 * accounts for subsequent /auth/login calls.
 */
export async function registerSimulatedUser(
  payload: RegisterPayload
): Promise<RegisterResult> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  return {
    username: payload.username.trim(),
    fullName: payload.fullName.trim(),
    email: payload.email.trim(),
    message: 'You can now sign in with a DummyJSON account.',
  };
}
