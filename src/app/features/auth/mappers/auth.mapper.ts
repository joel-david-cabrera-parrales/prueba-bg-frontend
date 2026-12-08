import { AuthResponseDto, LoginRequest, RefreshTokenRequest, RevokeAllRequest, RevokeSessionRequest } from '../models/auth-api.models';
import { AuthSession } from '../models/auth-session.entity';

export class AuthMapper {
  static toAuthSession(dto: AuthResponseDto): AuthSession {
    return {
      accessToken: dto.accessToken,
      refreshToken: dto.refreshToken,
      expiresAt: new Date(dto.expiresAt),
      tokenType: dto.tokenType,
      userId: dto.userId,
    };
  }

  static toLoginRequest(email: string, password: string): LoginRequest {
    return { email, password };
  }

  static toRefreshTokenRequest(refreshToken: string): RefreshTokenRequest {
    return { refreshToken };
  }

  static toRevokeSessionRequest(sessionId: string): RevokeSessionRequest {
    return { sessionId };
  }

  static toRevokeAllRequest(reason?: string | null): RevokeAllRequest {
    return { reason: reason ?? null };
  }
}
