import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { PocPageHeaderComponent } from '../poc-page-header/poc-page-header.component';
import { PocSideMenuComponent } from '../poc-side-menu/poc-side-menu.component';

export type PocPageShellVariant = 'default' | 'detail';

@Component({
  selector: 'app-poc-page-shell',
  standalone: true,
  imports: [CommonModule, PocSideMenuComponent, PocPageHeaderComponent],
  templateUrl: './poc-page-shell.component.html',
  styleUrl: './poc-page-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PocPageShellComponent {
  @Input({ required: true }) public topbarTitle = '';
  @Input() public variant: PocPageShellVariant = 'default';
}
