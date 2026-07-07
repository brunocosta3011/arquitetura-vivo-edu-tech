import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

export type DefaultChipTone = 'neutral' | 'info' | 'danger';

@Component({
  selector: 'app-default-chip',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './default-chip.component.html',
  styleUrl: './default-chip.component.scss',
})
export class DefaultChipComponent {
  @Input() public label = '';
  @Input() public tone: DefaultChipTone = 'neutral';
}
