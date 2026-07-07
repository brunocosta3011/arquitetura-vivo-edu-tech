import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, HostBinding, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export type PocButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type PocButtonType = 'button' | 'submit' | 'reset';
export type PocButtonSize = 'md' | 'sm';

@Component({
  selector: 'app-poc-button',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './poc-button.component.html',
  styleUrl: './poc-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PocButtonComponent {
  @Input() public variant: PocButtonVariant = 'secondary';
  @Input() public type: PocButtonType = 'button';
  @Input() public size: PocButtonSize = 'md';
  @Input() public disabled = false;
  @Input() public loading = false;
  @Input() public icon = '';
  @Input() public iconOnly = false;
  @Input() public fullWidth = false;
  @Input() public ariaLabel = '';
  @Input() public title = '';
  @Output() public buttonClick = new EventEmitter<MouseEvent>();

  @HostBinding('class.poc-button-host--full')
  public get isFullWidth(): boolean {
    return this.fullWidth;
  }

  public get isDisabled(): boolean {
    return this.disabled || this.loading;
  }

  public get resolvedAriaLabel(): string | null {
    return this.ariaLabel || this.title || null;
  }
}
