import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-poc-empty-state',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './poc-empty-state.component.html',
  styleUrl: './poc-empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PocEmptyStateComponent {
  @Input() public title = 'Nenhum registro encontrado.';
  @Input() public description = '';
  @Input() public icon = 'inbox';
}
