import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, HostBinding, Input } from '@angular/core';

export type PocPanelSurface = 'default' | 'soft' | 'alt';
export type PocPanelPadding = 'none' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-poc-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './poc-panel.component.html',
  styleUrl: './poc-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PocPanelComponent {
  @Input() public title = '';
  @Input() public subtitle = '';
  @Input() public ariaLabel = '';
  @Input() public surface: PocPanelSurface = 'default';
  @Input() public padding: PocPanelPadding = 'md';

  @HostBinding('class.poc-panel--soft')
  public get isSoftSurface(): boolean {
    return this.surface === 'soft';
  }

  @HostBinding('class.poc-panel--alt')
  public get isAltSurface(): boolean {
    return this.surface === 'alt';
  }

  @HostBinding('class.poc-panel--padding-none')
  public get hasNoPadding(): boolean {
    return this.padding === 'none';
  }

  @HostBinding('class.poc-panel--padding-sm')
  public get hasSmallPadding(): boolean {
    return this.padding === 'sm';
  }

  @HostBinding('class.poc-panel--padding-lg')
  public get hasLargePadding(): boolean {
    return this.padding === 'lg';
  }

  @HostBinding('attr.aria-label')
  public get resolvedAriaLabel(): string | null {
    return this.ariaLabel || this.title || null;
  }
}
