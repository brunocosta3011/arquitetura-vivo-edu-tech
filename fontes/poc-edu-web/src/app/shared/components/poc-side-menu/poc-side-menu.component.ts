import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/auth/auth.service';

interface PocMenuItem {
  label: string;
  icon: string;
  route: string;
  activePrefix?: string;
}

@Component({
  selector: 'app-poc-side-menu',
  exportAs: 'pocSideMenu',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './poc-side-menu.component.html',
  styleUrl: './poc-side-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PocSideMenuComponent {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  public isOpen = false;

  public readonly items: PocMenuItem[] = [
    { label: 'Minhas Trilhas', icon: 'school', route: '/minhas-trilhas' },
    { label: 'Gestão de Usuários', icon: 'manage_accounts', route: '/admin/usuarios' },
    { label: 'Gestão de Trilhas', icon: 'edit_document', route: '/admin/trilhas' },
    { label: 'Gestão de Avaliações', icon: 'quiz', route: '/admin/quizzes' },
    { label: 'Integrações & Conectividade', icon: 'hub', route: '/admin/carga' }
  ];

  public get visibleItems(): PocMenuItem[] {
    const user = this.auth.currentUser();
    const isAdmin = user?.role === 'ADMIN';

    return this.items.filter(item => {
      if (item.route.startsWith('/admin')) {
        return isAdmin;
      }
      return true;
    });
  }

  public toggle(): void {
    this.isOpen = !this.isOpen;
  }

  public close(): void {
    this.isOpen = false;
  }

  public navigateTo(route: string): void {
    this.close();
    void this.router.navigate([route]);
  }

  public isActive(item: PocMenuItem): boolean {
    const currentUrl = this.router.url.split('?')[0];
    if (item.route === '/radar/consultar-processos') {
      return currentUrl === item.route || /^\/monitoramento\/processos\/\d+$/.test(currentUrl);
    }
    if (item.route === '/radar/cluster-de-interesse') {
      return currentUrl.startsWith('/radar/cluster-de-interesse');
    }
    return currentUrl === item.route || (!!item.activePrefix && currentUrl.startsWith(item.activePrefix));
  }
}
