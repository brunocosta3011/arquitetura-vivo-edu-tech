import { Component, inject, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api/api.service';

@Component({
  selector: 'app-admin-carga',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="page">
      <header class="page-head">
        <h1><mat-icon class="head-icon">hub</mat-icon> Integrações e Conectividade</h1>
        <p class="muted">
          Gerencie as fontes de dados que alimentam a inteligência artificial (RAG) da plataforma Vivo Tech Academy.
        </p>
      </header>

      <!-- Mockup Area -->
      <section class="card glass-panel mockup-section">
        <h2>Fontes Ativas</h2>
        <div class="integration-card active">
          <div class="integration-info">
              <mat-icon class="integration-icon">api</mat-icon>
              <div>
                <h3>API Percipio (REST)</h3>
                <p class="muted">Sincronização agendada de conteúdos técnicos.</p>
              </div>
          </div>
          <div class="integration-status">
              <span class="status-badge success"><span class="dot"></span> Conectado</span>
              <span class="status-time">Última sincronização: hoje às 14:00</span>
              <span class="status-check">Check de integração OK</span>
          </div>
        </div>
      </section>

      <!-- Options Area -->
      <section class="card glass-panel options-section">
        <h2>Adicionar Nova Fonte</h2>
        
        <div class="options-grid">
          <div class="option-card" (click)="selectOption('api')" [class.selected]="selectedOption() === 'api'">
              <mat-icon class="option-icon">settings_input_component</mat-icon>
              <h3>Nova Integração (API/Webhook)</h3>
              <p>Conecte sistemas externos de forma direta.</p>
          </div>
          
          <div class="option-card" (click)="selectOption('upload')" [class.selected]="selectedOption() === 'upload'">
              <mat-icon class="option-icon">file_upload</mat-icon>
              <h3>Importar Base (.xlsx)</h3>
              <p>Faça upload manual de uma planilha.</p>
          </div>
        </div>

        @if (selectedOption() === 'api') {
          <div class="future-alert">
            <mat-icon class="alert-icon">info</mat-icon>
            <div>
              <h4>Funcionalidade Futura</h4>
              <p>Em breve será possível cadastrar chaves de API e mapeamentos de Webhooks de forma dinâmica. Atualmente a plataforma opera como prova de conceito (PoC) com foco e otimização para a importação massiva manual de planilhas.</p>
            </div>
          </div>
        }

        @if (selectedOption() === 'upload') {
          <div class="upload-container">
            <h3>Upload de Planilha Assíncrono</h3>
            @if (msg()) { 
              <div class="msg" [class.error]="isError()">{{ msg() }}</div> 
            }

            <div class="upload-area" (click)="fileInput.click()" (dragover)="onDragOver($event)" (drop)="onDrop($event)">
              <mat-icon class="upload-icon">cloud_upload</mat-icon>
              <p>Arraste a planilha aqui ou clique para selecionar</p>
              <input type="file" #fileInput (change)="onFileSelected($event)" accept=".xlsx" class="file-input" />
            </div>

            @if (selectedFile()) {
              <div class="file-info">
                <span style="display: flex; align-items: center; gap: 8px;"><mat-icon>description</mat-icon> {{ selectedFile()?.name }}</span>
                <span class="file-size">{{ formatSize(selectedFile()?.size) }}</span>
              </div>
            }

            @if (loading() && jobStatus() === 'PROCESSING' && totalLinhas() > 0) {
              <div class="progress-container">
                <div class="progress-label">
                  <span>Processando...</span>
                  <span>{{ linhasProcessadas() }} / {{ totalLinhas() }} linhas</span>
                </div>
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" [style.width.%]="(linhasProcessadas() / totalLinhas()) * 100"></div>
                </div>
              </div>
            }

            <div class="actions">
              <button class="btn primary" [disabled]="!selectedFile() || loading()" (click)="upload()">
                @if (loading()) {
                  <span class="spinner-sm"></span> 
                  @if (jobStatus() === 'PENDING') {
                    Iniciando job...
                  } @else if (jobStatus() === 'PROCESSING') {
                    Extraindo inteligência...
                  } @else {
                    Enviando planilha...
                  }
                } @else {
                  Iniciar Importação
                }
              </button>
            </div>
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    .page { max-width: 960px; margin: 0 auto; padding: 24px 16px; }
    h1 { margin: 0; font-size: 28px; display: flex; align-items: center; gap: 10px; }
    .head-icon { font-size: 32px; width: 32px; height: 32px; color: var(--color-primary); filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1)); }
    .muted { color: var(--color-text-muted); margin-top: 8px; line-height: 1.5; }
    
    .card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 24px; margin-top: 24px; }
    h2 { margin: 0 0 20px; font-size: 20px; font-weight: 600; }
    h3 { margin: 0 0 16px; font-size: 18px; }
    
    /* Mockup Integration Card */
    .integration-card { display: flex; justify-content: space-between; align-items: center; padding: 20px; border: 1px solid var(--color-border); border-radius: 12px; background: rgba(0,0,0,0.02); }
    .integration-info { display: flex; align-items: center; gap: 16px; }
    .integration-icon { font-size: 36px; width: 36px; height: 36px; color: var(--color-primary); background: rgba(102,0,153,0.1); padding: 12px; border-radius: 12px; }
    .integration-info h3 { margin: 0 0 4px 0; font-size: 18px; }
    .integration-info p { margin: 0; font-size: 14px; }
    
    .integration-status { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
    .status-badge { display: flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 20px; font-size: 13px; font-weight: 600; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .status-badge .dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
    .status-time { font-size: 13px; color: var(--color-text-muted); }
    .status-check { font-size: 12px; font-weight: 500; color: #10b981; background: rgba(16,185,129,0.1); padding: 2px 8px; border-radius: 4px; }

    /* Options Grid */
    .options-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .option-card { border: 2px solid var(--color-border); border-radius: 12px; padding: 24px; text-align: center; cursor: pointer; transition: all 0.2s ease; background: var(--color-surface); }
    .option-card:hover { border-color: rgba(102,0,153,0.4); background: rgba(102,0,153,0.02); transform: translateY(-2px); }
    .option-card.selected { border-color: var(--color-primary); background: rgba(102,0,153,0.05); box-shadow: 0 4px 12px rgba(102,0,153,0.1); }
    .option-icon { font-size: 40px; width: 40px; height: 40px; color: var(--color-primary); margin-bottom: 12px; }
    .option-card h3 { margin: 0 0 8px 0; font-size: 18px; }
    .option-card p { margin: 0; font-size: 14px; color: var(--color-text-muted); line-height: 1.4; }

    /* Future Alert */
    .future-alert { display: flex; gap: 16px; padding: 20px; border-radius: 12px; background: rgba(59,130,246,0.05); border: 1px solid rgba(59,130,246,0.2); margin-top: 10px; }
    .alert-icon { color: #3b82f6; font-size: 28px; width: 28px; height: 28px; }
    .future-alert h4 { margin: 0 0 6px 0; color: #1e3a8a; font-size: 16px; }
    .future-alert p { margin: 0; color: #1e40af; font-size: 14px; line-height: 1.5; }

    /* Upload Container */
    .upload-container { padding: 24px; border: 1px solid var(--color-border); border-radius: 12px; background: rgba(0,0,0,0.01); }
    .upload-area { border: 2px dashed var(--color-border); border-radius: 12px; padding: 40px 20px; text-align: center; background: rgba(0,0,0,0.03); transition: all 0.2s; margin-bottom: 20px; cursor: pointer; }
    .upload-area:hover { border-color: var(--color-primary); background: rgba(102,0,153,0.05); }
    .upload-icon { font-size: 48px; width: 48px; height: 48px; color: var(--color-primary); margin-bottom: 12px; }
    .file-input { display: none; }
    
    .file-info { display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.05); padding: 12px 16px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); margin-bottom: 20px; font-weight: 500; }
    .file-size { color: var(--color-text-muted); font-size: 14px; }
    
    .progress-container { margin-bottom: 20px; padding: 16px; background: rgba(0,0,0,0.05); border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); }
    .progress-label { display: flex; justify-content: space-between; margin-bottom: 8px; font-weight: 500; font-size: 14px; color: var(--color-text); }
    .progress-bar-bg { width: 100%; height: 8px; background: rgba(0,0,0,0.2); border-radius: 4px; overflow: hidden; }
    .progress-bar-fill { height: 100%; background: var(--color-primary); transition: width 0.3s ease; }

    .actions { display: flex; justify-content: flex-end; }
    .btn { padding: 10px 20px; border-radius: 8px; font: inherit; cursor: pointer; font-weight: 500; display: flex; align-items: center; gap: 8px; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-outline { background: transparent; border: 1px solid var(--color-border); color: var(--color-text); }
    .btn-outline:hover { background: rgba(255,255,255,0.05); }
    .btn.primary { background: var(--color-primary); color: #fff; border: none; }
    .btn.primary:not(:disabled):hover { box-shadow: var(--shadow-glow); filter: brightness(1.1); }
    
    .spinner-sm { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-radius: 50%; border-top-color: #fff; animation: spin 1s ease-in-out infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    
    .msg { padding: 14px 16px; border-radius: 10px; margin-bottom: 20px; font-weight: 500; background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
    .msg.error { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; }
    
    /* Responsive tweaks */
    @media (max-width: 768px) {
      .options-grid { grid-template-columns: 1fr; }
      .integration-card { flex-direction: column; align-items: flex-start; gap: 16px; }
      .integration-status { align-items: flex-start; }
    }
  `]
})
export class AdminCargaComponent implements OnDestroy {
  private api = inject(ApiService);
  private pollIntervalId: any;

  selectedOption = signal<'api' | 'upload'>('upload');

  selectedFile = signal<File | null>(null);
  loading = signal(false);
  msg = signal<string | null>(null);
  isError = signal(false);

  jobStatus = signal<string | null>(null);
  linhasProcessadas = signal(0);
  totalLinhas = signal(0);

  selectOption(opt: 'api' | 'upload') {
    this.selectedOption.set(opt);
    // Limpa estado se mudar de aba
    if (opt === 'api' && this.loading()) {
       // Opcional: Avisar usuário antes de mudar se tiver upando,
       // mas por agora vamos só resetar as mensagens
    }
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer?.files?.length && this.selectedOption() === 'upload') {
      this.handleFile(event.dataTransfer.files[0]);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.handleFile(input.files[0]);
    }
  }

  handleFile(file: File) {
    if (file.name.endsWith('.xlsx')) {
      this.selectedFile.set(file);
      this.msg.set(null);
    } else {
      this.showError('Por favor, selecione um arquivo Excel (.xlsx).');
    }
  }

  upload() {
    const file = this.selectedFile();
    if (!file) return;

    this.loading.set(true);
    this.msg.set(null);
    this.jobStatus.set(null);
    this.linhasProcessadas.set(0);
    this.totalLinhas.set(0);
    this.isError.set(false);
    
    this.api.uploadPlanilha(file).subscribe({
      next: (res) => {
        if (res.jobId) {
          this.jobStatus.set('PENDING');
          this.startPolling(res.jobId);
        } else {
          // Fallback
          this.msg.set(res.mensagem || 'Planilha carregada com sucesso!');
          this.selectedFile.set(null);
          this.loading.set(false);
        }
      },
      error: (err) => {
        this.showError(err.error?.erro || 'Erro ao fazer upload da planilha.');
        this.loading.set(false);
      }
    });
  }

  startPolling(jobId: string) {
    this.stopPolling(); // garante que não há outro loop
    
    this.pollIntervalId = setInterval(() => {
      this.api.getUploadStatus(jobId).subscribe({
        next: (statusObj) => {
          this.jobStatus.set(statusObj.status);
          this.totalLinhas.set(statusObj.totalLinhas || 0);
          this.linhasProcessadas.set(statusObj.linhasProcessadas || 0);
          
          if (statusObj.status === 'COMPLETED') {
            this.stopPolling();
            this.loading.set(false);
            this.msg.set('Planilha processada com sucesso no RAG!');
            this.selectedFile.set(null);
          } else if (statusObj.status === 'FAILED') {
            this.stopPolling();
            this.loading.set(false);
            this.showError('Falha no processamento: ' + statusObj.mensagemErro);
          }
        },
        error: () => {
          this.stopPolling();
          this.loading.set(false);
          this.showError('Falha de conexão ao consultar status do processamento.');
        }
      });
    }, 2000);
  }

  stopPolling() {
    if (this.pollIntervalId) {
      clearInterval(this.pollIntervalId);
      this.pollIntervalId = null;
    }
  }

  showError(message: string) {
    this.msg.set(message);
    this.isError.set(true);
  }

  formatSize(bytes?: number): string {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  }
}
