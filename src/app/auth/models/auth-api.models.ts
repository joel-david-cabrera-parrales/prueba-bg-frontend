export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RevokeSessionRequest {
  sessionId: string;
}

export interface RevokeAllRequest {
  reason?: string | null;
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  tokenType: string;
  userId: string;
}

export type LoginResponseDto = AuthResponseDto;
export type RefreshTokenResponseDto = AuthResponseDto;
