import { Component, signal, inject, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../core/api/api.service';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-chatbot-tutor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (isVisible()) {
      <div class="chatbot-wrapper" [class.open]="isOpen()">
        <!-- FAB (Floating Action Button) -->
      @if (!isOpen()) {
        <button class="fab glass-panel pulse-anim" (click)="toggle()">
          <span class="fab-icon">🤖</span>
          <span class="fab-text">Tutor IA</span>
        </button>
      }

      <!-- Chat Window -->
      @if (isOpen()) {
        <div class="chat-window glass-panel">
          <header class="chat-header">
            <div class="bot-info">
              <span class="bot-avatar">🤖</span>
              <div>
                <h3 class="gradient-text">Tutor Vivo IA</h3>
                <span class="status">Online</span>
              </div>
            </div>
            <button class="close-btn" (click)="toggle()">✕</button>
          </header>

          <main class="chat-messages" #scrollMe>
            @for (msg of messages(); track $index) {
              <div class="message-row" [class.user]="msg.isUser">
                <div class="message-bubble" [class.user-bubble]="msg.isUser" [class.bot-bubble]="!msg.isUser">
                  {{ msg.text }}
                </div>
              </div>
            }
            @if (loading()) {
              <div class="message-row">
                <div class="message-bubble bot-bubble typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            }
          </main>

          <footer class="chat-input-area">
            <input 
              type="text" 
              [(ngModel)]="currentInput" 
              (keyup.enter)="sendMessage()" 
              placeholder="Pergunte sobre as trilhas..." 
              [disabled]="loading()"
            />
            <button (click)="sendMessage()" [disabled]="!currentInput.trim() || loading()" class="send-btn">
              ➤
            </button>
          </footer>
        </div>
      }
      </div>
    }
  `,
  styles: [`
    .chatbot-wrapper { position: fixed; bottom: 24px; right: 24px; z-index: 9999; }
    
    .fab {
      display: flex; align-items: center; gap: 12px; padding: 12px 24px;
      border-radius: 999px; border: 1px solid rgba(0, 210, 255, 0.4);
      background: linear-gradient(135deg, rgba(102,0,153,0.9), rgba(0,210,255,0.8));
      color: white; cursor: pointer; transition: all 0.3s;
      box-shadow: var(--shadow-glow);
    }
    .fab:hover { transform: scale(1.05); filter: brightness(1.2); }
    .fab-icon { font-size: 24px; }
    .fab-text { font-weight: 700; font-size: 16px; }

    .pulse-anim { animation: pulse 2s infinite; }
    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(0, 210, 255, 0.4); }
      70% { box-shadow: 0 0 0 15px rgba(0, 210, 255, 0); }
      100% { box-shadow: 0 0 0 0 rgba(0, 210, 255, 0); }
    }

    .chat-window {
      width: 360px; height: 500px; display: flex; flex-direction: column;
      border-radius: 20px; overflow: hidden;
      background: rgba(15, 17, 26, 0.85); border: 1px solid rgba(255, 255, 255, 0.15);
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
      transform-origin: bottom right; animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    @keyframes popIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }

    .chat-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 16px; border-bottom: 1px solid rgba(255,255,255,0.1);
      background: rgba(0,0,0,0.2);
    }
    
    .bot-info { display: flex; align-items: center; gap: 12px; }
    .bot-avatar { font-size: 28px; background: rgba(255,255,255,0.1); padding: 8px; border-radius: 50%; display: flex; }
    .bot-info h3 { margin: 0; font-size: 16px; font-weight: 700; }
    .status { font-size: 12px; color: var(--color-success); font-weight: 600; display: flex; align-items: center; gap: 4px; }
    .status::before { content: ''; width: 8px; height: 8px; background: var(--color-success); border-radius: 50%; display: inline-block; }
    
    .close-btn { background: none; border: none; color: var(--color-text-muted); font-size: 20px; cursor: pointer; transition: 0.2s; }
    .close-btn:hover { color: white; transform: rotate(90deg); }

    .chat-messages {
      flex: 1; padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px;
    }
    
    .message-row { display: flex; width: 100%; }
    .message-row.user { justify-content: flex-end; }
    
    .message-bubble { max-width: 85%; padding: 12px 16px; border-radius: 16px; font-size: 14px; line-height: 1.5; word-wrap: break-word; }
    .bot-bubble { background: rgba(255,255,255,0.1); border-bottom-left-radius: 4px; border: 1px solid rgba(255,255,255,0.05); }
    .user-bubble { background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark)); border-bottom-right-radius: 4px; color: white; }

    .typing-indicator span {
      display: inline-block; width: 6px; height: 6px; background: rgba(255,255,255,0.6); border-radius: 50%; margin: 0 2px;
      animation: type 1s infinite alternate;
    }
    .typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
    .typing-indicator span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes type { from { transform: translateY(0); opacity: 0.4; } to { transform: translateY(-4px); opacity: 1; } }

    .chat-input-area {
      display: flex; gap: 8px; padding: 16px; background: rgba(0,0,0,0.2); border-top: 1px solid rgba(255,255,255,0.1);
    }
    
    .chat-input-area input {
      flex: 1; padding: 12px 16px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.2);
      background: rgba(255,255,255,0.05); color: white; font-family: inherit; font-size: 14px;
    }
    .chat-input-area input:focus { outline: none; border-color: var(--color-secondary); background: rgba(0,0,0,0.4); }
    
    .send-btn {
      width: 44px; height: 44px; border-radius: 50%; border: none; background: var(--color-secondary); color: #000;
      display: flex; align-items: center; justify-content: center; font-size: 18px; cursor: pointer; transition: 0.2s;
    }
    .send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .send-btn:not(:disabled):hover { background: white; transform: scale(1.1); box-shadow: var(--shadow-glow); }
    
    @media (max-width: 640px) {
      .chat-window { width: calc(100vw - 32px); height: calc(100vh - 120px); position: fixed; bottom: 80px; right: 16px; }
    }
  `]
})
export class ChatbotTutorComponent implements AfterViewChecked {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  
  @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

  isVisible() {
    return this.router.url.includes('/admin/trilhas');
  }

  isOpen = signal(false);
  loading = signal(false);
  messages = signal<{text: string, isUser: boolean}[]>([
    { text: 'Olá! Sou seu tutor Vivo Tech IA. Em que posso te ajudar hoje na sua jornada de aprendizado?', isUser: false }
  ]);
  
  currentInput = '';
  chatId = `user-${Math.random().toString(36).substring(7)}`;

  ngAfterViewChecked() {        
      this.scrollToBottom();        
  } 

  scrollToBottom(): void {
      try {
          this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
      } catch(err) { }                 
  }

  toggle() {
    this.isOpen.update(v => !v);
  }

  sendMessage() {
    const text = this.currentInput.trim();
    if (!text) return;

    this.messages.update(m => [...m, { text, isUser: true }]);
    this.currentInput = '';
    this.loading.set(true);

    this.api.askRag({ question: text, chatId: this.chatId }).subscribe({
      next: (res) => {
        this.messages.update(m => [...m, { text: res.answer, isUser: false }]);
        this.loading.set(false);
      },
      error: () => {
        this.messages.update(m => [...m, { text: 'Desculpe, ocorreu um erro de conexão com a IA.', isUser: false }]);
        this.loading.set(false);
      }
    });
  }
}
