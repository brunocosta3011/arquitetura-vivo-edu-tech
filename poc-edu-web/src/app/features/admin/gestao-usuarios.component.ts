import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api/api.service';
import { Nivel, Usuario } from '../../core/api/models';
import { ModalComponent } from '../../shared/components/modal/modal.component';

@Component({
  selector: 'app-gestao-usuarios',
  standalone: true,
  imports: [FormsModule, ModalComponent, MatIconModule],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Gestão de Usuários</h1>
          <p class="muted">Gerencie os acessos e perfis da plataforma.</p>
        </div>
      </header>

      @if (msg()) { <div class="msg">{{ msg() }}</div> }

      <div class="toolbar">
        <div class="search-box">
          <span class="search-icon"><mat-icon style="font-size: 18px; width: 18px; height: 18px;">search</mat-icon></span>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="Pesquisar por nome ou e-mail" 
            class="search-input" 
          />
        </div>
        <button class="btn primary" (click)="abrirModal()">
          + Novo Usuário
        </button>
      </div>

      <div class="table-container card">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Perfil</th>
              <th>Nível</th>
              <th class="actions-col">Ações</th>
            </tr>
          </thead>
          <tbody>
            @for (u of usuariosFiltrados(); track u.id) {
              <tr>
                <td class="font-medium">{{ u.nome }}</td>
                <td>{{ u.email }}</td>
                <td>
                  <span class="badge" [class.admin-badge]="u.role === 'ADMIN'">
                    {{ u.role === 'ADMIN' ? 'Administrador' : 'Colaborador' }}
                  </span>
                </td>
                <td>
                  @if (u.role === 'COLABORADOR' || u.role === 'USER') {
                    <span class="badge alt">{{ u.nivel }}</span>
                  } @else {
                    <span class="text-muted">-</span>
                  }
                </td>
                <td class="actions-col">
                  <div class="acoes" style="display: flex; gap: 8px; justify-content: center; align-items: center;">
                    <button class="btn-icon" style="display: grid; place-items: center;" title="Editar" (click)="editar(u)">
                      <mat-icon style="font-size: 18px; width: 18px; height: 18px;">edit</mat-icon>
                    </button>
                    <button class="btn-icon text-danger" style="display: grid; place-items: center;" title="Excluir" (click)="excluir(u)">
                      <mat-icon style="font-size: 18px; width: 18px; height: 18px;">delete</mat-icon>
                    </button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="empty-state">
                  <p class="muted">Nenhum usuário encontrado.</p>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <app-modal 
        [isOpen]="isModalOpen" 
        [title]="editandoId ? 'Editar Usuário' : 'Novo Usuário'" 
        (close)="fecharModal()">
        
        <div class="form">
          <label>Nome <input [(ngModel)]="nome" placeholder="Ex.: João Silva" /></label>
          <label>E-mail <input [(ngModel)]="email" placeholder="Ex.: joao.silva@vivo.com" type="email" /></label>
          <label>Perfil de Acesso
            <select [(ngModel)]="role">
              <option value="COLABORADOR">Colaborador</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </label>
          
          @if (role === 'COLABORADOR' || role === 'USER') {
            <label>Nível de Desenvolvedor
              <select [(ngModel)]="nivel">
                <option value="INICIANTE">Iniciante</option>
                <option value="INTERMEDIARIO">Intermediário</option>
                <option value="AVANCADO">Avançado</option>
              </select>
            </label>
          }

          <div class="form-actions">
            <button class="btn btn-outline" (click)="fecharModal()">Cancelar</button>
            <button class="btn primary" (click)="salvar()">{{ editandoId ? 'Salvar Alterações' : 'Cadastrar' }}</button>
          </div>
        </div>
      </app-modal>
    </div>
  `,
  styles: [`
    .page { max-width: 1000px; margin: 0 auto; padding: 24px 16px; }
    .page-head { margin-bottom: 24px; }
    h1 { margin: 0 0 4px; font-size: 28px; color: var(--color-text); }
    .muted { color: var(--color-text-muted); font-size: 14px; margin: 0; }
    
    .toolbar { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .search-box { position: relative; flex: 1; max-width: 400px; }
    .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 14px; color: var(--color-text-muted); }
    .search-input { width: 100%; padding: 10px 12px 10px 36px; border: 1px solid var(--color-border); border-radius: 8px; font: inherit; color: var(--color-text); outline: none; }
    .search-input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(15,98,254,0.1); }
    
    .btn { padding: 9px 16px; border: 1px solid var(--color-border); background: #fff; border-radius: 6px; font: inherit; font-weight: 500; cursor: pointer; transition: all 0.2s; }
    .btn:hover { background: #f8fafc; }
    .btn.primary { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
    .btn.primary:hover { background: var(--color-primary-dark); }
    .btn-outline { background: transparent; color: var(--color-text); }
    .btn-icon { background: none; border: none; cursor: pointer; padding: 4px; border-radius: 4px; transition: background 0.2s; }
    .btn-icon:hover { background: #f1f5f9; }
    .text-danger { color: var(--color-danger); }
    
    .card { background: #fff; border: 1px solid var(--color-border); border-radius: 8px; box-shadow: var(--shadow-sm); overflow: hidden; }
    
    .data-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 14px; }
    .data-table th { padding: 14px 16px; font-weight: 600; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); background: #f8fafc; }
    .data-table td { padding: 14px 16px; border-bottom: 1px solid var(--color-border); color: var(--color-text); vertical-align: middle; }
    .data-table tbody tr:last-child td { border-bottom: none; }
    .data-table tbody tr:hover { background: #f8fafc; }
    
    .actions-col { text-align: center; width: 100px; }
    .font-medium { font-weight: 500; }
    .text-muted { color: var(--color-text-muted); }
    .empty-state { text-align: center; padding: 48px; }
    
    .badge { background: #e0e7ff; color: #4338ca; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .badge.admin-badge { background: #fef2f2; color: #dc2626; }
    .badge.alt { background: #f1f5f9; color: #475569; }
    
    .form { display: grid; gap: 16px; }
    .form label { display: grid; gap: 6px; font-size: 13px; color: var(--color-text-muted); font-weight: 600; }
    .form input, .form select { padding: 10px 12px; border: 1px solid var(--color-border); border-radius: 6px; font: inherit; color: var(--color-text); }
    .form input:focus, .form select:focus { border-color: var(--color-primary); outline: none; }
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--color-border); }
    
    .msg { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; padding: 12px 14px; border-radius: 8px; margin-bottom: 24px; font-weight: 500; font-size: 14px; }
  `],
})
export class GestaoUsuariosComponent implements OnInit {
  private api = inject(ApiService);

  usuarios = signal<Usuario[]>([]);
  searchQuery = '';
  
  usuariosFiltrados = computed(() => {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) return this.usuarios();
    return this.usuarios().filter(u => 
      u.nome.toLowerCase().includes(query) || 
      u.email.toLowerCase().includes(query)
    );
  });

  // Modal State
  isModalOpen = false;
  editandoId: number | null = null;
  
  // Form State
  nome = '';
  email = '';
  role = 'COLABORADOR';
  nivel: Nivel = 'INICIANTE';
  
  msg = signal<string | null>(null);

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.api.usuarios().subscribe(u => this.usuarios.set(u));
  }

  abrirModal(): void {
    this.editandoId = null;
    this.nome = '';
    this.email = '';
    this.role = 'COLABORADOR';
    this.nivel = 'INICIANTE';
    this.isModalOpen = true;
  }
  
  editar(u: Usuario): void {
    this.editandoId = u.id;
    this.nome = u.nome;
    this.email = u.email;
    this.role = u.role === 'USER' ? 'COLABORADOR' : u.role;
    if (u.nivel) this.nivel = u.nivel;
    this.isModalOpen = true;
  }
  
  excluir(u: Usuario): void {
    if (confirm(`Tem certeza que deseja excluir o usuário ${u.nome}?`)) {
      // Simulando deleção para manter a interface fluída (na vida real chamaríamos API DELETE)
      this.usuarios.update(lista => lista.filter(x => x.id !== u.id));
      this.msg.set(`Usuário "${u.nome}" excluído com sucesso.`);
      setTimeout(() => this.msg.set(null), 3000);
    }
  }

  fecharModal(): void {
    this.isModalOpen = false;
  }

  salvar(): void {
    if (!this.nome || !this.email) {
      alert('Informe nome e e-mail.');
      return;
    }
    
    if (this.editandoId) {
      this.usuarios.update(lista => lista.map(u => {
        if (u.id === this.editandoId) {
          return { ...u, nome: this.nome, email: this.email, role: this.role as any, nivel: this.nivel };
        }
        return u;
      }));
      this.msg.set(`Usuário "${this.nome}" atualizado.`);
      this.fecharModal();
      setTimeout(() => this.msg.set(null), 3000);
    } else {
      // Create via API
      fetch('/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: this.nome,
          email: this.email,
          role: this.role,
          nivel: (this.role === 'COLABORADOR' || this.role === 'USER') ? this.nivel : null
        })
      })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Erro ao criar usuário');
      })
      .then(() => {
        this.msg.set(`Usuário "${this.nome}" criado com sucesso.`);
        this.fecharModal();
        this.carregarUsuarios();
        setTimeout(() => this.msg.set(null), 3000);
      })
      .catch(err => {
        alert(err.message);
      });
    }
  }
}
