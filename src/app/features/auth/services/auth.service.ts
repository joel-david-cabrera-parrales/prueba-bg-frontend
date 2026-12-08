import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, finalize, map, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LocalStorageService } from '../../../shared/services/storage/local-storage.service';
import { AuthMapper } from '../mappers/auth.mapper';
import { AuthResponseDto } from '../models/auth-api.models';
import { AUTH_SESSION_STORAGE_KEY, AuthSession } from '../models/auth-session.entity';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly localStorage = inject(LocalStorageService);
  private readonly baseUrl = `${environment.apiUrl}auth`;

  login(email: string, password: string): Observable<AuthSession> {
    const request = AuthMapper.toLoginRequest(email, password);

    return this.http
      .post<AuthResponseDto>(`${this.baseUrl}/login`, request)
      .pipe(map((response) => AuthMapper.toAuthSession(response)), tap((session) => this.saveSession(session)));
  }

  refresh(refreshToken: string): Observable<AuthSession> {
    const request = AuthMapper.toRefreshTokenRequest(refreshToken);

    return this.http
      .post<AuthResponseDto>(`${this.baseUrl}/refresh`, request)
      .pipe(map((response) => AuthMapper.toAuthSession(response)), tap((session) => this.saveSession(session)));
  }

  revoke(sessionId: string): Observable<void> {
    const request = AuthMapper.toRevokeSessionRequest(sessionId);
    return this.http.post<void>(`${this.baseUrl}/revoke`, request);
  }

  revokeAll(reason?: string | null): Observable<void> {
    const request = AuthMapper.toRevokeAllRequest(reason);
    return this.http.post<void>(`${this.baseUrl}/revoke-all`, request);
  }

  logout(): Observable<void> {
    if (!this.getAccessToken()) {
      this.clearSession();
      return of(void 0);
    }

    return this.revokeAll('user-logout').pipe(
      tap({
        next: () => this.clearSession(),
        error: () => this.clearSession(),
      }),
      finalize(() => this.clearSession()),
    );
  }

  saveSession(session: AuthSession): void {
    this.localStorage.set<AuthSession>(AUTH_SESSION_STORAGE_KEY, session);
  }

  getSession(): AuthSession | null {
    const session = this.localStorage.get<AuthSession>(AUTH_SESSION_STORAGE_KEY);
    if (!session) {
      return null;
    }

    return {
      ...session,
      expiresAt: new Date(session.expiresAt),
    };
  }

  clearSession(): void {
    this.localStorage.remove(AUTH_SESSION_STORAGE_KEY);
  }

  getAccessToken(): string | null {
    return this.getSession()?.accessToken ?? null;
  }

  getRefreshToken(): string | null {
    return this.getSession()?.refreshToken ?? null;
  }

  isAuthenticated(): boolean {
    const session = this.getSession();
    if (!session?.accessToken) {
      return false;
    }

    return session.expiresAt.getTime() > Date.now();
  }
}
