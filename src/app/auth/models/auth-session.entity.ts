export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
  tokenType: string;
  userId: string;
}

export const AUTH_SESSION_STORAGE_KEY = 'auth_session';
