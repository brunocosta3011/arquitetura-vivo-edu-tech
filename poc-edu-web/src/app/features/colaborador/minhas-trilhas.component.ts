import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api/api.service';
import { Curso, Trilha, Usuario, Resultado } from '../../core/api/models';
import { AuthService } from '../../core/auth/auth.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-minhas-trilhas',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe],
  template: `
    <div class="page">
      <header class="page-head card">
        <div>
          <h1>Minhas Trilhas</h1>
          <p class="muted">Explore sua jornada de conhecimento guiada por IA.</p>
        </div>
      </header>

      @if (loading()) { <div class="loading-state"><div class="spinner"></div><p>Sincronizando jornadas...</p></div> }

      <div class="trilhas-grid">
        @for (t of trilhas(); track t.id) {
          <section class="card">
            <div class="card-head">
              <h2>{{ t.titulo }}</h2>
              <span class="badge">{{ t.nivel }}</span>
            </div>
            <p class="muted objective">{{ t.objetivo }}</p>

            <div class="cursos-list">
              @for (c of t.cursos; track c.id) {
                <div class="curso" [class.done]="c.concluido">
                  <div class="curso-thumbnail">
                    <img [src]="getLogoUrlForCurso(c.titulo)" alt="Logo" class="curso-logo" />
                    @if (c.concluido) {
                      <div class="status-overlay done">✓ Concluído</div>
                    } @else {
                      <div class="status-overlay pending">Pendente</div>
                    }
                  </div>
                  <div class="curso-main">
                    <div class="curso-titulo">{{ c.titulo }}</div>
                    <p class="curso-texto">{{ c.descricao }}</p>
                    <div class="curso-meta">
                      <span class="tag">{{ c.tipo }}</span>
                      <span class="tag">⏱ {{ c.duracaoHoras }}h</span>
                    </div>
                  </div>
                  <div class="curso-actions">
                    <button class="btn btn-outline" (click)="concluir(c)">
                      {{ c.concluido ? 'Refazer' : 'Concluir' }}
                    </button>
                    <a class="btn primary" [routerLink]="['/quiz', c.id]" [queryParams]="{ usuarioId: usuarioId() }">Avaliação IA</a>
                  </div>
                </div>
              }
            </div>
          </section>
        } @empty {
          @if (!loading()) { 
            <div class="empty-state card">
              <h2>Nenhuma trilha encontrada</h2>
              <p class="muted">Você ainda não possui jornadas atribuídas ao seu perfil.</p>
            </div> 
          }
        }
      </div>

      <!-- Avaliações Avulsas -->
      @if (quizzesAvulsos().length > 0) {
        <div class="section-title">
          <h2>Avaliações Avulsas</h2>
          <p class="muted">Quizzes atribuídos diretamente a você.</p>
        </div>
        <div class="trilhas-grid">
          <section class="card">
            <div class="cursos-list">
              @for (qa of quizzesAvulsos(); track qa.id) {
                <div class="curso">
                  <div class="curso-thumbnail">
                    <img [src]="getLogoUrlForCurso(qa.cursoTitulo)" alt="Logo" class="curso-logo" />
                  </div>
                  <div class="curso-main">
                    <div class="curso-titulo">{{ qa.cursoTitulo }}</div>
                    <p class="curso-texto">Avaliação de conhecimentos</p>
                  </div>
                  <div class="curso-actions">
                    <a class="btn primary" [routerLink]="['/quiz', qa.quizId]" [queryParams]="{ usuarioId: usuarioId() }">Avaliação IA</a>
                  </div>
                </div>
              }
            </div>
          </section>
        </div>
      }

      <!-- Histórico de Avaliações -->
      <div class="section-title" style="margin-top: 48px;">
        <h2>Meu Histórico de Avaliações</h2>
        <p class="muted">Resultados e notas dos quizzes que você já respondeu.</p>
      </div>
      <div class="card p-0">
        <table class="data-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Avaliação (Curso)</th>
              <th>Acertos</th>
              <th>Nota</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            @for (r of historico(); track r.id) {
              <tr>
                <td>{{ r.realizadoEm | date:'dd/MM/yyyy HH:mm' }}</td>
                <td class="font-medium">{{ r.cursoTitulo }}</td>
                <td>{{ r.acertos }} / {{ r.total }}</td>
                <td>
                  <span class="score-text" [class.success]="!r.reforcoRecomendado" [class.danger]="r.reforcoRecomendado">
                    {{ r.percentual }}%
                  </span>
                </td>
                <td>
                  @if (r.reforcoRecomendado) {
                    <span class="badge danger">Precisa Reforço</span>
                  } @else {
                    <span class="badge success">Aprovado</span>
                  }
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="empty-state">Nenhuma avaliação realizada ainda.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 900px; margin: 0 auto; padding: 32px 16px; }
    .page-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 24px; padding: 24px; flex-wrap: wrap; }
    h1 { margin: 0; font-size: 28px; font-weight: 700; color: var(--color-text); }
    .muted { color: var(--color-text-muted); margin: 6px 0 0; }
    
    .loading-state, .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 64px 20px; text-align: center; }
    .loading-state p { margin-top: 16px; color: var(--color-text-muted); }
    
    .trilhas-grid { display: flex; flex-direction: column; gap: 24px; }
    .card { padding: 28px; background: #fff; border: 1px solid var(--color-border); border-radius: 8px; box-shadow: var(--shadow-sm); }
    
    .card-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
    .card-head h2 { margin: 0; font-size: 22px; color: var(--color-text); font-weight: 700; }
    .objective { margin-bottom: 24px; font-size: 15px; line-height: 1.5; color: var(--color-text-muted); }
    
    .badge { background: #e0e7ff; color: #4338ca; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; border: 1px solid #c7d2fe; }
    .badge.success { background: #ecfdf5; color: #059669; border-color: #a7f3d0; }
    .badge.danger { background: #fef2f2; color: #dc2626; border-color: #fecaca; }
    
    .section-title { margin-bottom: 24px; padding: 0 8px; }
    .section-title h2 { margin: 0 0 4px; font-size: 22px; color: var(--color-text); }
    
    .data-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 14px; }
    .data-table th { padding: 14px 16px; font-weight: 600; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); background: #f8fafc; }
    .data-table td { padding: 14px 16px; border-bottom: 1px solid var(--color-border); color: var(--color-text); vertical-align: middle; }
    .data-table tbody tr:last-child td { border-bottom: none; }
    .score-text { font-weight: bold; }
    .score-text.success { color: #059669; }
    .score-text.danger { color: #dc2626; }
    .p-0 { padding: 0 !important; overflow: hidden; }
    .font-medium { font-weight: 500; }
    
    .cursos-list { 
      display: flex; 
      flex-direction: row; 
      gap: 16px; 
      overflow-x: auto;
      padding-bottom: 16px;
      scrollbar-width: thin;
    }
    .curso { 
      display: flex; 
      flex-direction: column; 
      gap: 12px; 
      padding: 16px; 
      background: #f8fafc; 
      border-radius: 8px; 
      border: 1px solid #e2e8f0; 
      transition: all 0.2s ease;
      min-width: 260px;
      max-width: 260px;
      flex-shrink: 0;
    }
    .curso:hover { 
      background: #fff; 
      border-color: #cbd5e1; 
      transform: translateY(-4px) scale(1.02); 
      box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); 
      z-index: 10;
    }
    
    .curso-thumbnail { position: relative; width: 100%; height: 140px; background: #e2e8f0; border-radius: 6px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
    .curso-logo { width: 100%; height: 100%; object-fit: cover; }
    .status-overlay { position: absolute; bottom: 0; left: 0; width: 100%; text-align: center; font-size: 11px; font-weight: bold; padding: 4px 0; color: #fff; }
    .status-overlay.done { background: rgba(34, 197, 94, 0.9); }
    .status-overlay.pending { background: rgba(148, 163, 184, 0.9); }
    
    .curso-main { display: flex; flex-direction: column; flex: 1; }
    .curso.done .curso-titulo { color: var(--color-text-muted); }
    .curso-titulo { font-weight: 600; font-size: 16px; color: var(--color-text); margin-bottom: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .curso-texto { color: var(--color-text-muted); margin: 0 0 12px; font-size: 13px; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; flex: 1; }
    
    .curso-meta { display: flex; gap: 8px; margin-top: auto; }
    .tag { font-size: 11px; padding: 4px 8px; background: #e2e8f0; border-radius: 4px; color: #475569; font-weight: 500; }
    
    .curso-actions { display: flex; flex-direction: row; gap: 8px; margin-top: 12px; }
    .btn { padding: 8px 12px; text-align: center; border-radius: 6px; font-size: 13px; font-weight: 600; text-decoration: none; border: none; cursor: pointer; transition: all 0.2s; flex: 1; }
    .btn-outline { background: #fff; border: 1px solid var(--color-border); color: var(--color-text); }
    .btn-outline:hover { background: #f1f5f9; border-color: #cbd5e1; }
    .btn.primary { background: var(--color-primary); color: #fff; }
    .btn.primary:hover { background: var(--color-primary-dark); }
    
    /* Scrollbar styling */
    .cursos-list::-webkit-scrollbar { height: 8px; }
    .cursos-list::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; }
    .cursos-list::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
    .cursos-list::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
  `],
})
export class MinhasTrilhasComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);

  usuarioId = computed(() => this.auth.currentUser()?.id ?? 2);
  trilhas = signal<Trilha[]>([]);
  historico = signal<Resultado[]>([]);
  quizzesAvulsos = signal<any[]>([]);
  loading = signal(false);

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    const id = this.usuarioId();
    forkJoin({
      trilhas: this.api.trilhasDoColaborador(id),
      conclusoes: this.api.conclusoes(id),
      resultados: this.api.resultados(id),
      quizzes: this.api.quizzesAtribuidos(id)
    }).subscribe(({ trilhas, conclusoes, resultados, quizzes }) => {
      const concluidos = new Set(conclusoes.filter(c => c.concluido).map(c => c.cursoId));
      trilhas.forEach(t => t.cursos.forEach(c => (c.concluido = concluidos.has(c.id))));
      this.trilhas.set(trilhas);
      this.historico.set(resultados);
      this.quizzesAvulsos.set(quizzes);
      this.loading.set(false);
    });
  }

  concluir(curso: Curso): void {
    this.api.concluirCurso(this.usuarioId(), curso.id, !curso.concluido).subscribe(() => this.carregar());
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
