import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api/api.service';
import { Curso, Quiz, Usuario } from '../../core/api/models';
import { ModalComponent } from '../../shared/components/modal/modal.component';

@Component({
  selector: 'app-admin-quizzes',
  standalone: true,
  imports: [FormsModule, CommonModule, ModalComponent, MatIconModule],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Gestão de Avaliações (Quizzes)</h1>
          <p class="muted">Gerencie avaliações geradas por IA e atribua-as aos desenvolvedores.</p>
        </div>
      </header>

      @if (msg()) { <div class="msg">{{ msg() }}</div> }

      <div class="toolbar">
        <div class="search-box">
          <span class="search-icon"><mat-icon style="font-size: 18px; width: 18px; height: 18px;">search</mat-icon></span>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="Pesquisar por curso..." 
            class="search-input" 
          />
        </div>
        <button class="btn primary" style="display: flex; align-items: center; gap: 6px;" (click)="abrirModalGerar()">
          <mat-icon style="font-size: 20px; width: 20px; height: 20px;">auto_awesome</mat-icon> Gerar Quiz com IA
        </button>
      </div>

      <div class="table-container card">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Curso Associado</th>
              <th>Qtd. Perguntas</th>
              <th class="actions-col">Ações</th>
            </tr>
          </thead>
          <tbody>
            @for (q of quizzesFiltrados(); track q.id) {
              <tr>
                <td><span class="badge alt">#{{ q.id }}</span></td>
                <td>
                  <div class="font-medium">{{ q.cursoTitulo || 'Curso ID: ' + q.cursoId }}</div>
                </td>
                <td>{{ q.perguntas?.length || 0 }} pergunta(s)</td>
                <td class="actions-col">
                  <div class="acoes">
                    <button class="btn-sm primary-text" style="display: grid; place-items: center;" (click)="atribuir(q)" title="Atribuir a Desenvolvedores">
                      <mat-icon style="font-size: 16px; width: 16px; height: 16px;">group_add</mat-icon> Atribuir
                    </button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="4" class="empty-state">
                  <p class="muted">Nenhuma avaliação encontrada.</p>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Modal de Gerar Quiz -->
      <app-modal 
        [isOpen]="isModalGerarOpen" 
        title="Gerar Novo Quiz com IA" 
        (close)="isModalGerarOpen = false">
        
        <div style="padding-bottom: 8px;">
          <p class="muted mb-4">Selecione um curso para gerar questões baseadas nele.</p>
          
          <div class="form">
            <label>Curso Base
              <select [(ngModel)]="cursoSelecionadoId">
                <option [ngValue]="null">Selecione um curso...</option>
                @for (c of cursos(); track c.id) {
                  <option [value]="c.id">{{ c.titulo }}</option>
                }
              </select>
            </label>
            <label>Quantidade de Perguntas
              <input type="number" [(ngModel)]="qtdPerguntas" min="1" max="10" />
            </label>
          </div>

          <div class="form-actions mt-4">
            <button class="btn btn-outline" (click)="isModalGerarOpen = false" [disabled]="loadingGerar()">Cancelar</button>
            <button class="btn primary" (click)="gerar()" [disabled]="!cursoSelecionadoId || loadingGerar()">
              @if (loadingGerar()) {
                <span class="spinner-sm"></span> Gerando...
              } @else {
                Gerar Quiz
              }
            </button>
          </div>
        </div>
      </app-modal>

      <!-- Modal de Atribuir Quiz -->
      <app-modal
        [isOpen]="quizParaAtribuir != null"
        title="Atribuir Avaliação a Desenvolvedores"
        (close)="quizParaAtribuir = null">
        
        <div style="padding-bottom: 8px;">
          <p class="muted mb-4">Selecione os desenvolvedores que receberão a avaliação de <strong>{{ quizParaAtribuir?.cursoTitulo }}</strong>.</p>
          
          <div class="user-list">
            @for (u of todosUsuarios(); track u.id) {
              <label class="user-item">
                <input type="checkbox" [checked]="devsSelecionados.has(u.id)" (change)="toggleDev(u.id)">
                <div class="user-info">
                  <span class="user-name">{{ u.nome }}</span>
                  <span class="badge sm">{{ u.nivel }}</span>
                </div>
              </label>
            } @empty {
              <p class="muted">Nenhum desenvolvedor encontrado.</p>
            }
          </div>

          <div class="form-actions mt-4">
            <button class="btn btn-outline" (click)="quizParaAtribuir = null">Cancelar</button>
            <button class="btn primary" [disabled]="devsSelecionados.size === 0" (click)="confirmarAtribuicao()">
              Atribuir Avaliação
            </button>
          </div>
        </div>
      </app-modal>

    </div>
  `,
  styles: [`
    .page { max-width: 1100px; margin: 0 auto; padding: 24px 16px; }
    .page-head { margin-bottom: 24px; }
    h1 { margin: 0 0 4px; font-size: 28px; color: var(--color-text); }
    .muted { color: var(--color-text-muted); font-size: 14px; margin: 0; }
    
    .toolbar { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .search-box { position: relative; flex: 1; max-width: 400px; }
    .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 14px; color: var(--color-text-muted); }
    .search-input { width: 100%; padding: 10px 12px 10px 36px; border: 1px solid var(--color-border); border-radius: 8px; font: inherit; color: var(--color-text); outline: none; }
    .search-input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(15,98,254,0.1); }
    
    .btn { padding: 9px 16px; border: 1px solid var(--color-border); background: #fff; border-radius: 6px; font: inherit; font-weight: 500; cursor: pointer; transition: all 0.2s; }
    .btn:hover:not(:disabled) { background: #f8fafc; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn.primary { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
    .btn.primary:hover:not(:disabled) { background: var(--color-primary-dark); }
    .btn-outline { background: transparent; color: var(--color-text); }
    
    .btn-sm { background: #f8fafc; border: 1px solid var(--color-border); padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 13px; font-weight: 500; transition: all 0.2s; display: flex; gap: 6px; align-items: center; }
    .btn-sm:hover { background: #e2e8f0; }
    .primary-text { color: var(--color-primary); }
    
    .card { background: #fff; border: 1px solid var(--color-border); border-radius: 8px; box-shadow: var(--shadow-sm); overflow: hidden; }
    
    .data-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 14px; }
    .data-table th { padding: 14px 16px; font-weight: 600; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); background: #f8fafc; }
    .data-table td { padding: 14px 16px; border-bottom: 1px solid var(--color-border); color: var(--color-text); vertical-align: middle; }
    .data-table tbody tr:last-child td { border-bottom: none; }
    .data-table tbody tr:hover { background: #f8fafc; }
    
    .actions-col { text-align: right; width: 140px; }
    .acoes { display: flex; gap: 8px; justify-content: flex-end; align-items: center; }
    .font-medium { font-weight: 500; margin-bottom: 2px; }
    .empty-state { text-align: center; padding: 48px; }
    
    .badge { background: #e0e7ff; color: #4338ca; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .badge.alt { background: #f1f5f9; color: #475569; }
    .badge.sm { font-size: 10px; padding: 2px 6px; }
    
    .msg { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; padding: 12px 14px; border-radius: 8px; margin-bottom: 24px; font-weight: 500; font-size: 14px; }
    
    .form { display: grid; gap: 14px; }
    .form label { display: grid; gap: 4px; font-size: 13px; color: var(--color-text-muted); font-weight: 600; }
    .form input, .form select { padding: 10px 12px; border: 1px solid var(--color-border); border-radius: 6px; font: inherit; color: var(--color-text); outline: none; }
    .form input:focus, .form select:focus { border-color: var(--color-primary); }
    
    .user-list { display: flex; flex-direction: column; gap: 8px; max-height: 300px; overflow-y: auto; padding-right: 4px; }
    .user-item { display: flex; align-items: center; gap: 12px; padding: 12px; background: #f8fafc; border: 1px solid var(--color-border); border-radius: 8px; cursor: pointer; transition: all 0.2s; }
    .user-item:hover { background: #f1f5f9; border-color: #cbd5e1; }
    .user-item input[type="checkbox"] { width: 16px; height: 16px; accent-color: var(--color-primary); cursor: pointer; }
    .user-info { display: flex; flex-direction: column; gap: 4px; }
    .user-name { font-weight: 600; color: var(--color-text); font-size: 14px; }
    
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 24px; border-top: 1px solid var(--color-border); margin-top: 24px; }
    
    .spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-radius: 50%; border-top-color: #fff; animation: spin 0.8s linear infinite; display: inline-block; vertical-align: middle; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .mb-4 { margin-bottom: 16px; }
    .mt-4 { margin-top: 16px; }
  `]
})
export class AdminQuizzesComponent implements OnInit {
  private api = inject(ApiService);

  quizzes = signal<Quiz[]>([]);
  cursos = signal<Curso[]>([]);
  todosUsuarios = signal<Usuario[]>([]);
  
  searchQuery = '';
  quizzesFiltrados = computed(() => {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) return this.quizzes();
    return this.quizzes().filter(q => 
      (q.cursoTitulo || '').toLowerCase().includes(query)
    );
  });

  // Modal Gerar
  isModalGerarOpen = false;
  cursoSelecionadoId: number | null = null;
  qtdPerguntas = 4;
  loadingGerar = signal(false);

  // Atribuição
  quizParaAtribuir: Quiz | null = null;
  devsSelecionados = new Set<number>();
  
  msg = signal<string | null>(null);

  ngOnInit(): void {
    this.carregarQuizzes();
    this.api.cursos().subscribe(c => this.cursos.set(c));
    this.api.usuarios().subscribe(u => this.todosUsuarios.set(u));
  }

  carregarQuizzes(): void {
    this.api.listarTodosQuizzes().subscribe(q => this.quizzes.set(q));
  }

  abrirModalGerar(): void {
    this.cursoSelecionadoId = null;
    this.qtdPerguntas = 4;
    this.isModalGerarOpen = true;
  }

  gerar(): void {
    if (!this.cursoSelecionadoId) return;
    this.loadingGerar.set(true);

    // No backend: POST /cursos/{id}/quiz/gerar retorna o formato base (CriarQuizRequest)
    // Precisamos fazer uma chain aqui se a api não suportar gerar e criar direto.
    // O ideal seria /quiz/gerar criar o quiz de fato, mas para manter a UI parecida com a POC original:
    const idCurso = this.cursoSelecionadoId;
    
    // Supondo que a API gere via ChatClient e a gente passe pra criar
    this.api.gerarQuiz(idCurso, 0).subscribe({ // O 0 como usuarioId é apenas dummy
      next: (dto: any) => {
        // Envia de volta para criar e salvar
        this.api.criarQuiz(idCurso, dto).subscribe(() => {
          this.msg.set('Avaliação gerada e salva com sucesso!');
          this.isModalGerarOpen = false;
          this.loadingGerar.set(false);
          this.carregarQuizzes();
          setTimeout(() => this.msg.set(null), 3000);
        });
      },
      error: () => {
        this.msg.set('Erro ao gerar avaliação.');
        this.loadingGerar.set(false);
        setTimeout(() => this.msg.set(null), 3000);
      }
    });
  }

  atribuir(q: Quiz): void {
    this.devsSelecionados.clear();
    this.quizParaAtribuir = q;
  }

  toggleDev(id: number): void {
    if (this.devsSelecionados.has(id)) {
      this.devsSelecionados.delete(id);
    } else {
      this.devsSelecionados.add(id);
    }
  }

  confirmarAtribuicao(): void {
    if (!this.quizParaAtribuir || this.devsSelecionados.size === 0) return;
    
    const usuarioIds = Array.from(this.devsSelecionados);
    this.api.atribuirQuiz(this.quizParaAtribuir.id, { usuarioIds }).subscribe(a => {
      this.msg.set(`Avaliação de "${this.quizParaAtribuir!.cursoTitulo}" atribuída a ${a.length} colaborador(es).`);
      this.quizParaAtribuir = null;
      setTimeout(() => this.msg.set(null), 4000);
    });
  }
}
