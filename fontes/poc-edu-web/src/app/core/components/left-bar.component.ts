import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-left-bar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="left-bar">
      <div class="brand">
        <span class="brand-avatar">P</span>
        <div class="brand-text">
          <span class="brand-name">Portal de</span>
          <span class="brand-name">Avaliação</span>
        </div>
      </div>
      
      <nav class="nav-menu">
        <p class="menu-label">MENU PRINCIPAL</p>
        
        @if (isAdmin()) {
          <a routerLink="/admin/usuarios" routerLinkActive="active" class="nav-item">
            <span class="icon">👥</span>
            <span>Gestão de Usuários</span>
          </a>
          <a routerLink="/admin/trilhas" routerLinkActive="active" class="nav-item">
            <span class="icon">📚</span>
            <span>Gestão de Trilhas</span>
          </a>
          <a routerLink="/admin/carga" routerLinkActive="active" class="nav-item">
            <span class="icon">⬆️</span>
            <span>Carga de Dados</span>
          </a>
          <a href="http://localhost:9933/swagger-ui/index.html" target="_blank" class="nav-item">
            <span class="icon">📖</span>
            <span>Swagger (API Docs)</span>
          </a>
        } @else {
          <a routerLink="/minhas-trilhas" routerLinkActive="active" class="nav-item">
            <span class="icon">🎯</span>
            <span>Minhas Trilhas</span>
          </a>
        }
      </nav>
    </aside>
  `,
  styles: [`
    .left-bar {
      width: 260px;
      height: 100vh;
      background: #ffffff;
      border-right: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      box-shadow: 2px 0 5px rgba(0,0,0,0.02);
      z-index: 1000;
    }

    .brand {
      height: 64px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 24px;
      border-bottom: 1px solid var(--color-border);
    }

    .brand-avatar {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      background: var(--color-primary); 
      color: white;
      font-size: 16px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
    }

    .brand-name {
      font-size: 15px;
      font-weight: 700;
      color: var(--color-primary);
      line-height: 1.1;
      font-family: 'Outfit', sans-serif;
    }

    .nav-menu {
      padding: 24px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .menu-label {
      font-size: 11px;
      font-weight: 600;
      color: var(--color-text-tertiary, #9A9A9A);
      margin: 0 0 12px 12px;
      letter-spacing: 0.5px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 8px;
      text-decoration: none;
      color: var(--color-text-muted);
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .nav-item:hover {
      background: #f8fafc;
      color: var(--color-primary);
    }

    .nav-item.active {
      background: rgba(0, 114, 188, 0.08); /* Primary color w/ opacity */
      color: var(--color-primary);
      font-weight: 600;
    }
    
    .icon {
      font-size: 16px;
    }
  `]
})
export class LeftBarComponent {
  private authService = inject(AuthService);
  isAdmin = () => this.authService.currentUser()?.role === 'ADMIN';
}
