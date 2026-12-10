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
  const response = await fetch(`${DUMMYJSON_BASE_URL}/auth/login`, {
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

  const data = (await response.json()) as LoginResponse & DummyJsonErrorBody;

  if (!response.ok) {
    throw new Error(
      data.message || 'Check your username and password and try again.'
    );
  }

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
