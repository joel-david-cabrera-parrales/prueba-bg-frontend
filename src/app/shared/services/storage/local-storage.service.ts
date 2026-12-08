import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LocalStorageService {
  get<T>(key: string): T | null {
    const raw = this.storage()?.getItem(key);
    if (raw === null || raw === undefined) {
      return null;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    this.storage()?.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    this.storage()?.removeItem(key);
  }

  clear(): void {
    this.storage()?.clear();
  }

  has(key: string): boolean {
    const storage = this.storage();
    if (!storage) {
      return false;
    }

    return storage.getItem(key) !== null;
  }

  private storage(): Storage | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }

    return window.localStorage;
  }
}
