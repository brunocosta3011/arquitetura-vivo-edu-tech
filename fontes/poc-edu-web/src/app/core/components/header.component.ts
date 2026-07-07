import { Component, inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  template: `
    <header class="header">
      <div class="breadcrumb">
        <!-- Optional Breadcrumbs could go here based on Route -->
      </div>
      
      <div class="actions">
        <div class="user-profile">
          <div class="avatar">{{ userInitial() }}</div>
          <div class="user-details">
            <span class="user-name">{{ userName() }}</span>
            <span class="user-role">{{ isAdmin() ? 'Administrador' : 'Colaborador' }}</span>
          </div>
        </div>
        <button class="btn-logout" (click)="logout()" title="Sair do sistema">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </button>
      </div>
    </header>
  `,
  styles: [`
    .header {
      height: 64px;
      background: #ffffff;
      border-bottom: 1px solid var(--color-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 32px;
      position: sticky;
      top: 0;
      z-index: 999;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    }

    .breadcrumb {
      flex: 1;
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      color: var(--color-text);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 600;
    }

    .user-details {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--color-text);
      line-height: 1.2;
    }

    .user-role {
      font-size: 11px;
      color: var(--color-text-muted);
      margin-top: 2px;
    }

    .btn-logout {
      background: transparent;
      border: none;
      color: var(--color-text-muted);
      cursor: pointer;
      padding: 8px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .btn-logout:hover {
      background: #fef2f2;
      color: var(--color-danger);
    }
  `]
})
export class HeaderComponent {
  private authService = inject(AuthService);

  userName = () => this.authService.currentUser()?.name ?? '';
  userInitial = () => this.authService.currentUser()?.name?.[0] ?? 'U';
  isAdmin = () => this.authService.currentUser()?.role === 'ADMIN';

  logout(): void {
    this.authService.logout();
  }
}
