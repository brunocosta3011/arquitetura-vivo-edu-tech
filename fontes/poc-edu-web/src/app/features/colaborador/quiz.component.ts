import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api/api.service';
import { Quiz, Resultado } from '../../core/api/models';

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page">
      @if (loading()) { 
        <div class="loading-state">
          <div class="spinner"></div>
          <p class="muted">Preparando sua avaliação IA...</p>
        </div>
      }
      
      @if (erro()) {
        <div class="alert alert-danger glass-panel">
          <p>{{ erro() }}</p>
          <button class="btn btn-outline" (click)="gerarQuiz()" [disabled]="gerando()">
            {{ gerando() ? 'Gerando com IA...' : 'Gerar Quiz com IA ✨' }}
          </button>
          <a class="btn" routerLink="/minhas-trilhas">Voltar</a>
        </div>
      }

      @if (quiz(); as q) {
        <header class="page-head glass-panel">
          <h1 class="gradient-text">Avaliação IA: Jornada de Aprendizado</h1>
          <p class="muted">Mostre o que você aprendeu. A IA avaliará seu conhecimento.</p>
        </header>

        @if (!resultado()) {
          <div class="quiz-container">
            @for (p of q.perguntas; track p.id; let i = $index) {
              <section class="card glass-panel question-card" [class.answered]="respostas.has(p.id)">
                <div class="question-header">
                  <span class="q-number">Questão {{ i + 1 }}</span>
                </div>
                <h3>{{ p.enunciado }}</h3>
                <div class="options">
                  @for (a of p.alternativas; track a.id) {
                    <label class="alt-label" [class.selected]="respostas.get(p.id) === a.id">
                      <input type="radio" [name]="'p' + p.id" [value]="a.id" (change)="responder(p.id, a.id)" />
                      <div class="radio-custom"></div>
                      <span class="alt-text">{{ a.texto }}</span>
                    </label>
                  }
                </div>
              </section>
            }
            <div class="actions">
              <button class="btn primary btn-large" (click)="enviar()" [disabled]="enviando() || respostas.size < q.perguntas.length">
                {{ enviando() ? 'Analisando respostas...' : 'Concluir Avaliação' }}
              </button>
            </div>
          </div>
        } @else {
          <section class="card resultado-card glass-panel">
            <h2>Resultado da Avaliação</h2>
            
            <div class="score-circle" [class.danger]="resultado()!.reforcoRecomendado">
              <div class="score-value">{{ resultado()!.percentual }}%</div>
            </div>
            
            <p class="score-details">{{ resultado()!.acertos }} acertos de {{ resultado()!.total }} questões</p>
            
            @if (resultado()!.reforcoRecomendado) {
              <div class="feedback-alert warning">
                <span class="icon">⚠</span>
                <p>Recomendamos revisar o conteúdo da trilha e tentar novamente para fixar melhor o aprendizado.</p>
              </div>
            } @else {
              <div class="feedback-alert success">
                <span class="icon">✨</span>
                <p>Excelente desempenho! Você demonstrou domínio sólido sobre os conceitos apresentados.</p>
              </div>
            }
            
            <div class="actions">
              <a class="btn primary" routerLink="/minhas-trilhas">Retornar às Trilhas</a>
            </div>
          </section>
        }
      }
    </div>
  `,
  styles: [`
    .page { max-width: 800px; margin: 0 auto; padding: 40px 16px; }
    .page-head { padding: 32px; margin-bottom: 24px; text-align: center; }
    h1 { margin: 0 0 12px; font-size: 28px; }
    .muted { color: var(--color-text-muted); margin: 0; }
    
    .loading-state { text-align: center; padding: 60px 0; }
    .loading-state p { margin-top: 16px; }
    
    .alert-danger { padding: 32px; text-align: center; display: flex; flex-direction: column; gap: 16px; align-items: center; }
    
    .quiz-container { display: flex; flex-direction: column; gap: 24px; }
    
    .question-card { padding: 32px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; transition: transform 0.3s, border-color 0.3s; box-shadow: var(--shadow-sm); }
    .question-card:hover { transform: translateY(-2px); border-color: #cbd5e1; }
    .question-card.answered { border-color: var(--color-primary); box-shadow: 0 0 0 1px var(--color-primary); }
    
    .question-header { margin-bottom: 16px; }
    .q-number { background: var(--color-primary); color: #fff; padding: 6px 12px; border-radius: 999px; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; }
    
    .question-card h3 { margin: 0 0 24px; font-size: 20px; color: var(--color-text); line-height: 1.4; }
    
    .options { display: flex; flex-direction: column; gap: 12px; }
    
    .alt-label {
      display: flex; gap: 16px; align-items: center; padding: 16px 20px; 
      background: #f8fafc; border: 1px solid #e2e8f0; 
      border-radius: 12px; cursor: pointer; transition: all 0.2s; color: var(--color-text);
    }
    .alt-label:hover { background: #f1f5f9; border-color: #cbd5e1; }
    .alt-label.selected { background: #eff6ff; border-color: var(--color-primary); }
    
    .alt-label input { display: none; }
    .radio-custom { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--color-text-muted); position: relative; transition: all 0.2s; }
    .alt-label.selected .radio-custom { border-color: var(--color-primary); }
    .alt-label.selected .radio-custom::after { content: ''; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 10px; height: 10px; background: var(--color-primary); border-radius: 50%; }
    
    .alt-text { font-size: 15px; line-height: 1.4; flex: 1; }
    
    .actions { display: flex; justify-content: center; margin-top: 32px; gap: 16px; }
    
    .btn { padding: 12px 24px; border-radius: 12px; font-weight: 600; text-decoration: none; border: none; cursor: pointer; display: inline-flex; justify-content: center; align-items: center; transition: all 0.3s; }
    .btn-outline { background: transparent; border: 1px solid var(--color-border); color: var(--color-text); }
    .btn-outline:hover { background: rgba(255,255,255,0.05); }
    .btn.primary { background: var(--color-primary); color: #fff; }
    .btn.primary:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.2); }
    .btn.primary:disabled { opacity: 0.5; cursor: not-allowed; filter: grayscale(1); box-shadow: none; }
    .btn-large { font-size: 16px; padding: 16px 40px; }
    
    .resultado-card { padding: 48px 32px; text-align: center; display: flex; flex-direction: column; align-items: center; }
    .resultado-card h2 { font-size: 28px; margin: 0 0 32px; color: var(--color-text); }
    
    .score-circle { width: 160px; height: 160px; border-radius: 50%; border: 8px solid var(--color-success); display: flex; align-items: center; justify-content: center; margin-bottom: 24px; box-shadow: 0 0 30px rgba(16, 185, 129, 0.3); }
    .score-circle.danger { border-color: var(--color-warning); box-shadow: 0 0 30px rgba(251, 191, 36, 0.3); }
    .score-value { font-size: 48px; font-weight: 900; font-family: 'Outfit', sans-serif; color: var(--color-text); }
    
    .score-details { font-size: 18px; color: var(--color-text-muted); margin: 0 0 32px; }
    
    .feedback-alert { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 24px; border-radius: 16px; margin-bottom: 32px; max-width: 500px; line-height: 1.5; }
    .feedback-alert .icon { font-size: 32px; }
    .feedback-alert p { margin: 0; }
    .feedback-alert.warning { background: #fffbeb; border: 1px solid #fcd34d; color: #92400e; }
    .feedback-alert.success { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
  `]
})
export class QuizComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  quiz = signal<Quiz | null>(null);
  loading = signal(true);
  erro = signal<string | null>(null);
  enviando = signal(false);
  gerando = signal(false);
  resultado = signal<Resultado | null>(null);

  respostas = new Map<number, number>();
  private usuarioId = 2;
  private cursoId = 0;

  ngOnInit(): void {
    this.cursoId = Number(this.route.snapshot.paramMap.get('cursoId'));
    this.usuarioId = Number(this.route.snapshot.queryParamMap.get('usuarioId')) || 2;
    this.carregarQuiz();
  }
  
  carregarQuiz(): void {
    this.loading.set(true);
    this.erro.set(null);
    this.api.obterQuiz(this.cursoId).subscribe({
      next: q => { this.quiz.set(q); this.loading.set(false); },
      error: () => { 
        this.erro.set('Este curso ainda não possui um quiz pré-configurado.'); 
        this.loading.set(false); 
      },
    });
  }

  gerarQuiz(): void {
    this.gerando.set(true);
    // This connects to the /cursos/{cursoId}/quiz/gerar API added in QuizController
    fetch(`/api/cursos/${this.cursoId}/quiz/gerar?qtd=4`, { method: 'POST' })
      .then(res => res.json())
      .then(req => {
        // Now post it to create
        this.api.criarQuiz(this.cursoId, req).subscribe({
          next: (q: any) => {
            this.quiz.set(q);
            this.erro.set(null);
            this.gerando.set(false);
          },
          error: (err: any) => {
            this.erro.set('Erro ao criar quiz.');
            this.gerando.set(false);
          }
        });
      })
      .catch(err => {
        this.erro.set('Erro de conexão ao gerar o quiz.');
        this.gerando.set(false);
      });
  }

  responder(perguntaId: number, alternativaId: number): void {
    this.respostas.set(perguntaId, alternativaId);
  }

  enviar(): void {
    const q = this.quiz();
    if (!q) return;
    this.enviando.set(true);
    const respostas = Array.from(this.respostas, ([perguntaId, alternativaId]) => ({ perguntaId, alternativaId }));
    this.api.submeterQuiz(q.id, { usuarioId: this.usuarioId, respostas }).subscribe({
      next: r => { this.resultado.set(r); this.enviando.set(false); },
      error: () => this.enviando.set(false),
    });
  }
}
