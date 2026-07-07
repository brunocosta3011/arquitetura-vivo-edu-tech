import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api/api.service';
import { Curso, Nivel, Trilha, Usuario } from '../../core/api/models';
import { ModalComponent } from '../../shared/components/modal/modal.component';

@Component({
  selector: 'app-admin-trilhas',
  standalone: true,
  imports: [FormsModule, CommonModule, ModalComponent, MatIconModule],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1>Gestão de Trilhas</h1>
          <p class="muted">Gerencie jornadas e utilize IA para criar novas trilhas.</p>
        </div>
      </header>

      @if (msg()) { <div class="msg">{{ msg() }}</div> }

      <div class="toolbar">
        <div class="search-box">
          <span class="search-icon"><mat-icon style="font-size: 18px; width: 18px; height: 18px;">search</mat-icon></span>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="Pesquisar por título ou objetivo" 
            class="search-input" 
          />
        </div>
        <button class="btn primary" style="display: flex; align-items: center; gap: 6px;" (click)="abrirModalIA()">
          <mat-icon style="font-size: 20px; width: 20px; height: 20px;">auto_awesome</mat-icon> Nova Trilha com IA
        </button>
      </div>

      <div class="table-container card">
        <table class="data-table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Nível</th>
              <th>Cursos</th>
              <th>Status</th>
              <th class="actions-col">Ações</th>
            </tr>
          </thead>
          <tbody>
            @for (t of trilhasFiltradas(); track t.id) {
              <tr>
                <td>
                  <div class="font-medium">{{ t.titulo }}</div>
                  <div class="text-xs muted-text">{{ t.objetivo | slice:0:60 }}{{ t.objetivo.length > 60 ? '...' : '' }}</div>
                </td>
                <td><span class="badge alt">{{ t.nivel }}</span></td>
                <td>{{ t.cursos.length }} curso(s)</td>
                <td><span class="badge status-badge">{{ t.status }}</span></td>
                <td class="actions-col">
                  <div class="acoes">
                    <button class="btn-sm" style="display: grid; place-items: center;" (click)="publicar(t)" title="Publicar">
                      <mat-icon style="font-size: 16px; width: 16px; height: 16px;">publish</mat-icon>
                    </button>
                    <button class="btn-sm primary-text" style="display: grid; place-items: center;" (click)="atribuir(t)" title="Atribuir">
                      <mat-icon style="font-size: 16px; width: 16px; height: 16px;">group_add</mat-icon>
                    </button>
                    <button class="btn-sm" style="display: grid; place-items: center;" (click)="visualizarDevs(t)" title="Visualizar Devs na Trilha">
                      <mat-icon style="font-size: 16px; width: 16px; height: 16px;">visibility</mat-icon>
                    </button>
                    <button class="btn-icon text-danger" style="display: grid; place-items: center;" title="Excluir" (click)="excluir(t)">
                      <mat-icon style="font-size: 20px; width: 20px; height: 20px;">delete</mat-icon>
                    </button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="empty-state">
                  <p class="muted">Nenhuma trilha encontrada.</p>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Modal de Criação via IA -->
      <app-modal 
        [isOpen]="isModalOpen" 
        title="Assistente de Criação de Trilhas IA" 
        [wide]="true"
        (close)="fecharModal()">
        
        <div class="split-view">
          
          <!-- Lado Esquerdo: Assistente -->
          <section class="assistant-panel">
            <h3 class="panel-title">Assistente Conversacional</h3>
            <p class="muted mb-4">Descreva o que deseja para que a IA busque os melhores cursos do catálogo.</p>
            
            <div class="chat-input-area">
              <input 
                [(ngModel)]="chatQuery" 
                placeholder="Ex.: Monte uma trilha forte de IA e Arquitetura..."
                (keyup.enter)="perguntarAssistente()"
              />
              <button class="btn primary" [disabled]="loadingRag()" (click)="perguntarAssistente()">
                @if (loadingRag()) {
                  <span class="spinner-sm"></span>
                } @else {
                  Perguntar
                }
              </button>
            </div>

            @if (aiResponse()) {
              <div class="chat-bubble ai">
                <div style="display: flex; align-items: center; gap: 6px;">
                  <mat-icon style="color: var(--color-primary); font-size: 20px; width: 20px; height: 20px;">auto_awesome</mat-icon>
                  <strong>Inteligência Artificial:</strong>
                </div>
                <p>{{ aiResponse() }}</p>
              </div>
            }

            <!-- Vitrine de Cursos Recomendados -->
            @if (cursosSugeridos().length > 0) {
              <div class="marketplace">
                <h4 class="mb-3">Cursos Recomendados</h4>
                <div class="cards-grid">
                  @for (c of cursosSugeridos(); track c.id) {
                    <div class="curso-card" [class.selected]="selecionados.has(c.id)">
                      <div class="curso-card-thumb">
                        <img [src]="getLogoUrlForCurso(c.titulo)" alt="Logo" class="curso-logo" />
                      </div>
                      <div class="curso-info">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 6px;">
                          <h5 style="margin: 0;">{{ c.titulo }}</h5>
                          <button class="btn-icon" style="padding: 2px;" (click)="mostrarDetalhes(c)" title="Ver Detalhes">
                            <mat-icon style="font-size: 18px; width: 18px; height: 18px; color: var(--color-primary);">info</mat-icon>
                          </button>
                        </div>
                        <span class="badge sm">{{ c.nivel }}</span>
                        <p class="muted-text text-xs mt-2">{{ c.duracaoHoras }}h · {{ c.tipo }}</p>
                      </div>
                      <button class="btn btn-outline btn-block mt-3" (click)="toggle(c.id)">
                        {{ selecionados.has(c.id) ? 'Remover' : '+ Adicionar' }}
                      </button>
                    </div>
                  }
                </div>
              </div>
            }
          </section>

          <!-- Lado Direito: Resumo da Trilha -->
          <section class="build-panel">
            <h3 class="panel-title">Configuração da Trilha</h3>
            
            <div class="form">
              <label>Título <input [(ngModel)]="titulo" placeholder="Ex.: Trilha IA para Devs" /></label>
              <label>Objetivo <input [(ngModel)]="objetivo" placeholder="Ex.: Capacitar devs em IA generativa" /></label>
              <label>Nível Alvo
                <select [(ngModel)]="nivel">
                  <option value="INICIANTE">Iniciante</option>
                  <option value="INTERMEDIARIO">Intermediário</option>
                  <option value="AVANCADO">Avançado</option>
                </select>
              </label>
            </div>

            <div class="carrinho mt-4">
              <h4 class="mb-3">Cursos Selecionados ({{ selecionados.size }})</h4>
              <ul class="carrinho-list">
                @for (cId of selecionados; track cId) {
                  <li>
                    <span>{{ getCursoTitulo(cId) }}</span>
                    <button class="btn-icon sm text-danger" (click)="toggle(cId)">×</button>
                  </li>
                } @empty {
                  <li class="empty-cart">Nenhum curso selecionado. Peça sugestões à IA!</li>
                }
              </ul>
            </div>

            <div class="form-actions mt-auto">
              <button class="btn btn-outline" (click)="fecharModal()">Cancelar</button>
              <button class="btn primary" (click)="criar()" [disabled]="selecionados.size === 0 || !titulo">
                Criar Trilha
              </button>
            </div>
          </section>
        </div>

      </app-modal>

      <!-- Modal de Detalhes do Curso -->
      <app-modal
        [isOpen]="cursoDetalhe != null"
        [title]="cursoDetalhe?.titulo || 'Detalhes do Curso'"
        (close)="cursoDetalhe = null">
        
        <div style="padding-bottom: 8px;">
          <span class="badge" style="margin-bottom: 12px; display: inline-block;">{{ cursoDetalhe?.nivel }}</span>
          <p style="color: var(--color-text); font-size: 15px; line-height: 1.6; margin-top: 0; white-space: pre-line;">
            {{ cursoDetalhe?.descricao || 'Nenhuma descrição disponível.' }}
          </p>
          <p class="muted mt-3">
            <strong>Tipo:</strong> {{ cursoDetalhe?.tipo }} <br>
            <strong>Carga Horária:</strong> {{ cursoDetalhe?.duracaoHoras }}h
          </p>
        </div>
      </app-modal>

      <!-- Modal de Atribuir Trilha -->
      <app-modal
        [isOpen]="trilhaParaAtribuir != null"
        title="Atribuir Trilha a Desenvolvedores"
        (close)="trilhaParaAtribuir = null">
        
        <div style="padding-bottom: 8px;">
          <p class="muted mb-4">Selecione os desenvolvedores que receberão a trilha <strong>{{ trilhaParaAtribuir?.titulo }}</strong>.</p>
          
          <div class="user-list">
            @for (u of desenvolvedoresDisponiveis(); track u.id) {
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
            <button class="btn btn-outline" (click)="trilhaParaAtribuir = null">Cancelar</button>
            <button class="btn primary" [disabled]="devsSelecionados.size === 0" (click)="confirmarAtribuicao()">
              Atribuir Trilha
            </button>
          </div>
        </div>
      </app-modal>

      <!-- Modal de Visualizar Devs -->
      <app-modal
        [isOpen]="trilhaVisualizar != null"
        title="Desenvolvedores na Trilha"
        (close)="trilhaVisualizar = null">
        
        <div style="padding-bottom: 8px;">
          <p class="muted mb-4">Desenvolvedores vinculados à trilha <strong>{{ trilhaVisualizar?.titulo }}</strong>.</p>
          
          <div class="user-list">
            @for (a of devsNaTrilha(); track a.id) {
              <div class="user-item" style="cursor: default; justify-content: space-between;">
                <div class="user-info">
                  <span class="user-name">{{ a.usuarioNome }}</span>
                </div>
                <span class="badge sm">{{ a.status }}</span>
              </div>
            } @empty {
              <p class="muted">Nenhum desenvolvedor vinculado a esta trilha ainda.</p>
            }
          </div>

          <div class="form-actions mt-4">
            <button class="btn btn-outline" (click)="trilhaVisualizar = null">Fechar</button>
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
    .btn-icon { background: none; border: none; cursor: pointer; padding: 4px; border-radius: 4px; transition: background 0.2s; font-size: 16px; }
    .btn-icon:hover { background: #f1f5f9; }
    .btn-sm { background: #f8fafc; border: 1px solid var(--color-border); padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 13px; font-weight: 500; transition: all 0.2s; }
    .btn-sm:hover { background: #e2e8f0; }
    .text-danger { color: var(--color-danger); }
    .primary-text { color: var(--color-primary); }
    
    .card { background: #fff; border: 1px solid var(--color-border); border-radius: 8px; box-shadow: var(--shadow-sm); overflow: hidden; }
    
    .data-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 14px; }
    .data-table th { padding: 14px 16px; font-weight: 600; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); background: #f8fafc; }
    .data-table td { padding: 14px 16px; border-bottom: 1px solid var(--color-border); color: var(--color-text); vertical-align: middle; }
    .data-table tbody tr:last-child td { border-bottom: none; }
    .data-table tbody tr:hover { background: #f8fafc; }
    
    .actions-col { text-align: right; width: 160px; }
    .acoes { display: flex; gap: 8px; justify-content: flex-end; align-items: center; }
    .font-medium { font-weight: 500; margin-bottom: 2px; }
    .muted-text { color: var(--color-text-muted); }
    .text-xs { font-size: 12px; }
    .empty-state { text-align: center; padding: 48px; }
    
    .badge { background: #e0e7ff; color: #4338ca; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .badge.alt { background: #f1f5f9; color: #475569; }
    .badge.status-badge { background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; }
    .badge.sm { font-size: 10px; padding: 2px 6px; }
    
    .msg { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; padding: 12px 14px; border-radius: 8px; margin-bottom: 24px; font-weight: 500; font-size: 14px; }
    
    /* MODAL UI */
    .split-view { display: grid; grid-template-columns: 1.2fr 1fr; gap: 32px; align-items: stretch; height: 100%; }
    @media (max-width: 768px) { .split-view { grid-template-columns: 1fr; gap: 24px; } }
    
    .panel-title { margin: 0 0 16px; font-size: 18px; font-weight: 700; color: var(--color-text); }
    .mb-3 { margin-bottom: 12px; }
    .mb-4 { margin-bottom: 16px; }
    .mt-2 { margin-top: 8px; }
    .mt-3 { margin-top: 12px; }
    .mt-4 { margin-top: 16px; }
    .mt-auto { margin-top: auto; }
    
    .chat-input-area { display: flex; gap: 12px; margin-bottom: 20px; }
    .chat-input-area input { flex: 1; padding: 10px 14px; border: 1px solid var(--color-border); border-radius: 6px; font: inherit; color: var(--color-text); outline: none; }
    .chat-input-area input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(15,98,254,0.1); }
    
    .chat-bubble { background: #f1f5f9; border: 1px solid #e2e8f0; padding: 16px; border-radius: 12px; border-bottom-left-radius: 4px; margin-bottom: 24px; font-size: 14px; line-height: 1.5; }
    .chat-bubble p { margin: 8px 0 0; }
    
    .marketplace { background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid var(--color-border); }
    .cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
    .curso-card { display: flex; flex-direction: column; justify-content: space-between; border: 1px solid var(--color-border); border-radius: 8px; background: #fff; transition: all 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.02); overflow: hidden; }
    .curso-card:hover { border-color: #cbd5e1; transform: translateY(-1px); box-shadow: var(--shadow-sm); }
    .curso-card.selected { border-color: var(--color-primary); background: #eff6ff; }
    
    .curso-card-thumb { width: 100%; height: 80px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    .curso-card-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .curso-info { padding: 12px; }
    .btn-block { width: 100%; display: block; margin: 12px; width: calc(100% - 24px); }
    
    .curso-info h5 { margin: 0 0 6px; font-size: 14px; font-weight: 600; color: var(--color-text); line-height: 1.3; }
    
    .build-panel { display: flex; flex-direction: column; }
    .form { display: grid; gap: 14px; }
    .form label { display: grid; gap: 4px; font-size: 13px; color: var(--color-text-muted); font-weight: 600; }
    .form input, .form select { padding: 10px 12px; border: 1px solid var(--color-border); border-radius: 6px; font: inherit; color: var(--color-text); outline: none; }
    .form input:focus, .form select:focus { border-color: var(--color-primary); }
    
    .carrinho { background: #f8fafc; border: 1px solid var(--color-border); border-radius: 8px; padding: 16px; flex: 1; min-height: 200px; max-height: 300px; overflow-y: auto; }
    .carrinho h4 { margin: 0 0 12px; font-size: 14px; font-weight: 600; color: var(--color-text); }
    .carrinho-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
    .carrinho-list li { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: #fff; border: 1px solid var(--color-border); border-radius: 6px; font-size: 13px; color: var(--color-text); box-shadow: 0 1px 2px rgba(0,0,0,0.02); }
    .empty-cart { background: transparent !important; border: 1px dashed var(--color-border) !important; color: var(--color-text-muted) !important; text-align: center; justify-content: center !important; padding: 16px !important; box-shadow: none !important; }
    
    .user-list { display: flex; flex-direction: column; gap: 8px; max-height: 300px; overflow-y: auto; padding-right: 4px; }
    .user-item { display: flex; align-items: center; gap: 12px; padding: 12px; background: #f8fafc; border: 1px solid var(--color-border); border-radius: 8px; cursor: pointer; transition: all 0.2s; }
    .user-item:hover { background: #f1f5f9; border-color: #cbd5e1; }
    .user-item input[type="checkbox"] { width: 16px; height: 16px; accent-color: var(--color-primary); cursor: pointer; }
    .user-info { display: flex; flex-direction: column; gap: 4px; }
    .user-name { font-weight: 600; color: var(--color-text); font-size: 14px; }
    
    .form-actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 24px; border-top: 1px solid var(--color-border); margin-top: 24px; }
    
    .spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-radius: 50%; border-top-color: #fff; animation: spin 0.8s linear infinite; display: inline-block; vertical-align: middle; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
})
export class AdminTrilhasComponent implements OnInit {
  private api = inject(ApiService);

  cursos = signal<Curso[]>([]);
  trilhas = signal<Trilha[]>([]);
  
  searchQuery = '';
  trilhasFiltradas = computed(() => {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) return this.trilhas();
    return this.trilhas().filter(t => 
      t.titulo.toLowerCase().includes(query) || 
      t.objetivo.toLowerCase().includes(query)
    );
  });

  // Modal IA State
  isModalOpen = false;
  selecionados = new Set<number>();
  titulo = '';
  objetivo = '';
  nivel: Nivel = 'INTERMEDIARIO';
  msg = signal<string | null>(null);

  // RAG Chat State
  chatQuery = '';
  loadingRag = signal(false);
  aiResponse = signal<string | null>(null);
  cursosSugeridos = signal<Curso[]>([]);
  
  // Detalhes do Curso
  cursoDetalhe: Curso | null = null;

  // Atribuição de Trilha
  trilhaParaAtribuir: Trilha | null = null;
  todosUsuarios = signal<Usuario[]>([]);
  devsSelecionados = new Set<number>();
  
  // Visualizar Devs
  trilhaVisualizar: Trilha | null = null;
  devsNaTrilha = signal<any[]>([]);

  desenvolvedoresDisponiveis = computed(() => {
    // Retorna todos, pois o admin vai escolher (ou podemos filtrar por nível)
    return this.todosUsuarios();
  });

  mostrarDetalhes(curso: Curso): void {
    this.cursoDetalhe = curso;
  }

  visualizarDevs(t: Trilha): void {
    this.api.listarDevsDaTrilha(t.id).subscribe(atribuicoes => {
      this.devsNaTrilha.set(atribuicoes);
      this.trilhaVisualizar = t;
    });
  }

  ngOnInit(): void {
    this.api.cursos().subscribe(c => this.cursos.set(c));
    this.recarregarTrilhas();
  }

  recarregarTrilhas(): void {
    this.api.listarTrilhas().subscribe(t => this.trilhas.set(t));
  }

  abrirModalIA(): void {
    this.titulo = '';
    this.objetivo = '';
    this.selecionados.clear();
    this.chatQuery = '';
    this.aiResponse.set(null);
    this.cursosSugeridos.set([]);
    this.isModalOpen = true;
  }

  fecharModal(): void {
    this.isModalOpen = false;
  }

  getCursoTitulo(id: number): string {
    const todos = this.cursos();
    const curso = todos.find(c => c.id === id);
    if (curso) return curso.titulo;
    
    const sug = this.cursosSugeridos().find(c => c.id === id);
    return sug ? sug.titulo : `Curso #${id}`;
  }

  perguntarAssistente(): void {
    if (!this.chatQuery.trim()) return;

    this.loadingRag.set(true);
    this.aiResponse.set(null);
    this.cursosSugeridos.set([]);

    this.api.sugerirCursosParaTrilha(this.chatQuery).subscribe({
      next: (res) => {
        this.aiResponse.set(res.mensagem);
        this.cursosSugeridos.set(res.cursosSugestao || []);
        
        const currentCursos = [...this.cursos()];
        let changed = false;
        (res.cursosSugestao || []).forEach(sug => {
          if (!currentCursos.some(c => c.id === sug.id)) {
            currentCursos.push(sug);
            changed = true;
          }
        });
        if (changed) this.cursos.set(currentCursos);

        this.loadingRag.set(false);
      },
      error: (err) => {
        console.error('Erro na RAG:', err);
        this.aiResponse.set('Desculpe, ocorreu um erro ao consultar o assistente de IA. Tente novamente.');
        this.loadingRag.set(false);
      }
    });
  }

  toggle(id: number): void {
    if (this.selecionados.has(id)) {
      this.selecionados.delete(id);
    } else {
      this.selecionados.add(id);
    }
  }

  criar(): void {
    const cursoIds = Array.from(this.selecionados);
    if (!this.titulo || cursoIds.length === 0) {
      alert('Informe um título e selecione ao menos um curso.');
      return;
    }
    this.api.criarTrilha({ titulo: this.titulo, objetivo: this.objetivo, nivel: this.nivel, cursoIds }).subscribe(t => {
      this.msg.set(`Trilha "${t.titulo}" criada com sucesso!`);
      this.fecharModal();
      this.recarregarTrilhas();
      setTimeout(() => this.msg.set(null), 4000);
    });
  }

  publicar(t: Trilha): void {
    this.api.publicarTrilha(t.id).subscribe(() => {
      this.msg.set(`Trilha "${t.titulo}" publicada.`);
      this.recarregarTrilhas();
      setTimeout(() => this.msg.set(null), 3000);
    });
  }

  atribuir(t: Trilha): void {
    this.api.usuarios().subscribe(usuarios => {
      this.todosUsuarios.set(usuarios);
      this.devsSelecionados.clear();
      this.trilhaParaAtribuir = t;
    });
  }

  confirmarAtribuicao(): void {
    if (!this.trilhaParaAtribuir || this.devsSelecionados.size === 0) return;
    
    const usuarioIds = Array.from(this.devsSelecionados);
    this.api.atribuirTrilha(this.trilhaParaAtribuir.id, { usuarioIds }).subscribe(a => {
      this.msg.set(`Trilha "${this.trilhaParaAtribuir!.titulo}" atribuída a ${a.length} colaborador(es).`);
      this.trilhaParaAtribuir = null;
      setTimeout(() => this.msg.set(null), 4000);
    });
  }

  toggleDev(id: number): void {
    if (this.devsSelecionados.has(id)) {
      this.devsSelecionados.delete(id);
    } else {
      this.devsSelecionados.add(id);
    }
  }
  
  excluir(t: Trilha): void {
    if (confirm(`Tem certeza que deseja excluir a trilha ${t.titulo}?`)) {
      this.trilhas.update(lista => lista.filter(x => x.id !== t.id));
      this.msg.set(`Trilha "${t.titulo}" excluída com sucesso.`);
      setTimeout(() => this.msg.set(null), 3000);
    }
  }

  getLogoUrlForCurso(titulo: string): string {
    const t = titulo.toLowerCase();
    if (t.includes('java')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg';
    if (t.includes('aws')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-original-wordmark.svg';
    if (t.includes('azure')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/azure/azure-original.svg';
    if (t.includes('python')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg';
    if (t.includes('c#') || t.includes('csharp')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/csharp/csharp-original.svg';
    if (t.includes('go') || t.includes('golang')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original.svg';
    if (t.includes('security') || t.includes('segurança')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/networkx/networkx-original.svg';
    if (t.includes('devops') || t.includes('sre')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg';
    if (t.includes('ai') || t.includes('ia') || t.includes('inteligência')) return 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tensorflow/tensorflow-original.svg';
    
    return 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=140&q=80';
  }
}
