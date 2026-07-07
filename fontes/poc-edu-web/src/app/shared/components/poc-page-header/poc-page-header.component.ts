import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { PocSideMenuComponent } from '../poc-side-menu/poc-side-menu.component';

@Component({
  selector: 'app-poc-page-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './poc-page-header.component.html',
  styleUrl: './poc-page-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PocPageHeaderComponent {
  @Input({ required: true }) public menu!: PocSideMenuComponent;
}
