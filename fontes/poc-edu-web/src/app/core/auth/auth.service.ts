import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { inject } from '@angular/core';

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'ADMIN' | 'USER';
  nivel?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);

  private readonly MOCK_USERS: Record<string, User> = {
    'admin': { id: 1, email: 'admin@vivo.com', name: 'Admin Vivo', role: 'ADMIN' },
    'user1': { id: 2, email: 'user1@vivo.com', name: 'Dev Iniciante', role: 'USER', nivel: 'INICIANTE' },
    'user2': { id: 3, email: 'user2@vivo.com', name: 'Dev Intermediário', role: 'USER', nivel: 'INTERMEDIARIO' }
  };

  private readonly _currentUser = signal<User | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => !!this._currentUser());

  login(profileId: 'admin' | 'user1' | 'user2'): boolean {
    const user = this.MOCK_USERS[profileId];
    if (user) {
      this._currentUser.set(user);
      localStorage.setItem('poc_user', JSON.stringify(user));
      console.info('[Auth] Login bem-sucedido', { user: user.email });
      return true;
    }
    return false;
  }

  // Load from local storage on init
  constructor() {
    const saved = localStorage.getItem('poc_user');
    if (saved) {
      this._currentUser.set(JSON.parse(saved));
    }
  }

  logout(): void {
    const user = this._currentUser();
    this._currentUser.set(null);
    localStorage.removeItem('poc_user');
    console.info('[Auth] Logout', { user: user?.email });
    this.router.navigate(['/login']);
  }

  getToken(): string {
    // Mock JWT token for interceptor
    return this._currentUser() ? 'mock-jwt-token-vivo-poc' : '';
  }
}
