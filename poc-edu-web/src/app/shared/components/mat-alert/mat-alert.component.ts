import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  MatAlertAppearance,
  MatAlertSize,
  MatAlertSurface,
  MatAlertVariant,
} from './mat-alert.types';

@Component({
  selector: 'app-mat-alert',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mat-alert.component.html',
  styleUrl: './mat-alert.component.scss',
})
export class MatAlertComponent {
  @Input() message = '';
  @Input() showLeadingIcon = false;
  @Input() dismissible = false;
  @Input() surface: MatAlertSurface = 'flat';
  @Input() variant: MatAlertVariant = 'success';
  @Input() size: MatAlertSize = 'md';
  @Input() appearance: MatAlertAppearance = 'solid';

  @Output() readonly closed = new EventEmitter<void>();

  protected get hostClasses(): string[] {
    return [
      'mat-alert',
      `mat-alert--${this.variant}`,
      `mat-alert--${this.appearance}`,
      `mat-alert--${this.surface}`,
      `mat-alert--${this.size}`,
      this.dismissible ? 'mat-alert--dismissible' : '',
    ].filter(Boolean);
  }

  protected emitClosed(): void {
    this.closed.emit();
  }
}
