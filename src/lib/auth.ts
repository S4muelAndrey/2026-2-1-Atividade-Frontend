export const AUTH_STORAGE_KEY = "user";
export const AUTH_COOKIE_NAME = "auth_session";
const SESSION_MAX_AGE_SECONDS = 30 * 60;

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  accessToken: string;
  refreshToken: string;
};

type DummyJsonError = {
  message?: string;
};

export function isValidAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<AuthUser>;
  return (
    typeof candidate.username === "string" &&
    candidate.username.trim().length > 0 &&
    typeof candidate.firstName === "string" &&
    typeof candidate.lastName === "string"
  );
}

export function saveStoredUser(user: AuthUser): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  // biome-ignore lint/suspicious/noDocumentCookie: cookie syncs session state with Next.js proxy.ts
  document.cookie = `${AUTH_COOKIE_NAME}=1; path=/; max-age=${SESSION_MAX_AGE_SECONDS}; SameSite=Lax`;
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidAuthUser(parsed)) {
      clearStoredUser();
      return null;
    }

    return parsed;
  } catch {
    clearStoredUser();
    return null;
  }
}

export function ensureSessionCookie(): void {
  // biome-ignore lint/suspicious/noDocumentCookie: keep session cookie in sync when localStorage user exists
  document.cookie = `${AUTH_COOKIE_NAME}=1; path=/; max-age=${SESSION_MAX_AGE_SECONDS}; SameSite=Lax`;
}

export function clearStoredUser(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  // biome-ignore lint/suspicious/noDocumentCookie: clear session cookie on logout
  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

export async function loginWithDummyJson(
  username: string,
  password: string,
): Promise<AuthUser> {
  const response = await fetch("https://dummyjson.com/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      username: username.trim(),
      password,
      expiresInMins: 30,
    }),
  });

  const data = (await response.json()) as AuthUser & DummyJsonError;

  if (!response.ok) {
    throw new Error(data.message || "Usuário ou senha incorretos.");
  }

  return data;
}
