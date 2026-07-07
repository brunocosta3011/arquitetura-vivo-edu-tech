import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-poc-progress-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './poc-progress-bar.component.html',
  styleUrl: './poc-progress-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PocProgressBarComponent {
  @Input() public label = 'Carregando';
  @Input() public progress = 0;

  public get progressValue(): number {
    return Math.min(100, Math.max(0, Math.round(Number(this.progress) || 0)));
  }

  public get ariaLabel(): string {
    return `${this.label}: ${this.progressValue}%`;
  }
}
