import { Component, EventEmitter, Input, Output, ElementRef, Renderer2, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" *ngIf="isOpen" (click)="close.emit()">
      <div class="modal-dialog" [class.wide]="wide" (click)="$event.stopPropagation()">
        <header class="modal-header">
          <h2 class="modal-title">{{ title }}</h2>
          <button class="btn-close" (click)="close.emit()">×</button>
        </header>
        <div class="modal-body">
          <ng-content></ng-content>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(15, 23, 42, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: fadeIn 0.2s ease-out;
      padding: 16px;
    }
    .modal-dialog {
      background: #ffffff;
      border-radius: 8px;
      width: 100%;
      max-width: 500px;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1);
      animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .modal-dialog.wide {
      max-width: 1100px;
      height: 90vh;
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid var(--color-border);
    }
    .modal-title {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      color: var(--color-text);
    }
    .btn-close {
      background: transparent;
      border: none;
      font-size: 24px;
      line-height: 1;
      color: var(--color-text-muted);
      cursor: pointer;
      padding: 0;
    }
    .btn-close:hover {
      color: var(--color-text);
    }
    .modal-body {
      padding: 24px;
      overflow-y: auto;
      flex: 1;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
  `]
})
export class ModalComponent implements OnInit, OnDestroy {
  @Input() isOpen = false;
  @Input() title = 'Modal';
  @Input() wide = false;
  @Output() close = new EventEmitter<void>();

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnInit() {
    // Append the modal to the body to escape Angular Material's sidenav stacking context
    this.renderer.appendChild(document.body, this.el.nativeElement);
  }

  ngOnDestroy() {
    // Clean up when the component is destroyed
    if (this.el.nativeElement.parentNode) {
      this.renderer.removeChild(document.body, this.el.nativeElement);
    }
  }
}
