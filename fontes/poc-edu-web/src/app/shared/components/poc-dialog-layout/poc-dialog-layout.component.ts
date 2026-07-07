import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';

import { PocButtonComponent } from '../poc-button/poc-button.component';

@Component({
  selector: 'app-poc-dialog-layout',
  standalone: true,
  imports: [CommonModule, MatDialogModule, PocButtonComponent],
  templateUrl: './poc-dialog-layout.component.html',
  styleUrl: './poc-dialog-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PocDialogLayoutComponent {
  @Input() public title = '';
  @Input() public subtitle = '';
  @Input() public closeLabel = 'Voltar';
  @Input() public showClose = true;
  @Output() public closed = new EventEmitter<void>();
}
