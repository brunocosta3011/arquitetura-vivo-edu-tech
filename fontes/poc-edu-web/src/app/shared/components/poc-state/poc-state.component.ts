import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { PocButtonComponent } from '../poc-button/poc-button.component';
import { PocProgressBarComponent } from '../poc-progress-bar/poc-progress-bar.component';

export type PocStateType = 'loading' | 'empty' | 'error' | 'success';

@Component({
  selector: 'app-poc-state',
  standalone: true,
  imports: [CommonModule, MatIconModule, PocButtonComponent, PocProgressBarComponent],
  templateUrl: './poc-state.component.html',
  styleUrl: './poc-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PocStateComponent {
  @Input() public state: PocStateType = 'empty';
  @Input() public title = '';
  @Input() public message = '';
  @Input() public icon = '';
  @Input() public actionLabel = '';
  @Input() public progress: number | null = null;
  @Input() public progressLabel = 'Carregando';
  @Output() public stateAction = new EventEmitter<void>();

  public get resolvedIcon(): string {
    if (this.icon) {
      return this.icon;
    }

    const icons: Record<Exclude<PocStateType, 'success'>, string> = {
      loading: 'hourglass_empty',
      empty: 'inbox',
      error: 'error_outline',
    };

    return this.state === 'success' ? '' : icons[this.state];
  }

  public get resolvedTitle(): string {
    if (this.title) {
      return this.title;
    }

    const titles: Record<Exclude<PocStateType, 'success'>, string> = {
      loading: 'Carregando',
      empty: 'Nenhum registro encontrado.',
      error: 'Nao foi possivel carregar os dados.',
    };

    return this.state === 'success' ? '' : titles[this.state];
  }

  public get stateRole(): 'status' | 'alert' {
    return this.state === 'error' ? 'alert' : 'status';
  }

  public emitirAcao(): void {
    this.stateAction.emit();
  }
}
