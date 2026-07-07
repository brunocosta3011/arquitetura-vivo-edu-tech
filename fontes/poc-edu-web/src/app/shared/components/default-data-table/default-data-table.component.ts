import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { PocButtonComponent } from '../poc-button/poc-button.component';
import { PocStateComponent, PocStateType } from '../poc-state/poc-state.component';
import { DefaultChipComponent } from '../default-chip/default-chip.component';

export interface DefaultDataTableColumn {
  key: string;
  label: string;
  type?: 'text' | 'action' | 'actions' | 'chips' | 'text-actions' | 'risk' | 'select';
  actionIcon?: string;
  actionLabel?: string;
  actionsKey?: string;
}

export interface DefaultDataTableActionItem {
  icon: string;
  label: string;
  tooltip?: string;
  value?: string | number | null;
  disabled?: boolean;
}

export interface DefaultDataTableSelectOption {
  label: string;
  value: string | number;
}

export interface DefaultDataTableSelectCell {
  value: string | number | null;
  options: DefaultDataTableSelectOption[];
  ariaLabel?: string;
  disabled?: boolean;
}

export type DefaultDataTableCellValue =
  | string
  | number
  | string[]
  | DefaultDataTableActionItem[]
  | DefaultDataTableSelectCell
  | null
  | undefined;
export type DefaultDataTableRow = Record<string, DefaultDataTableCellValue>;

@Component({
  selector: 'app-default-data-table',
  standalone: true,
  imports: [CommonModule, MatIconModule, PocButtonComponent, PocStateComponent, DefaultChipComponent],
  templateUrl: './default-data-table.component.html',
  styleUrl: './default-data-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DefaultDataTableComponent implements OnChanges {
  @Input() public title = '';
  @Input() public columns: DefaultDataTableColumn[] = [];
  @Input() public rows: DefaultDataTableRow[] = [];
  @Input() public loading = false;
  @Input() public loadingStateTitle = 'Carregando dados';
  @Input() public loadingStateDescription = '';
  @Input() public loadingStateIcon = 'hourglass_empty';
  @Input() public emptyStateTitle = 'Nenhum registro encontrado.';
  @Input() public emptyStateDescription = '';
  @Input() public emptyStateIcon = 'inbox';
  @Input() public collapsible = true;
  @Input() public showHeader = true;
  @Input() public pageSizeOptions: number[] = [5, 10, 25];
  @Output() public actionClick = new EventEmitter<{
    columnKey: string;
    row: DefaultDataTableRow;
    action?: DefaultDataTableActionItem;
  }>();
  @Output() public selectChange = new EventEmitter<{
    columnKey: string;
    row: DefaultDataTableRow;
    value: string;
  }>();

  public collapsed = false;
  public pageSize = 5;
  public currentPage = 1;

  public get tableState(): PocStateType {
    return this.loading ? 'loading' : 'empty';
  }

  public get tableStateTitle(): string {
    return this.loading ? this.loadingStateTitle : this.emptyStateTitle;
  }

  public get tableStateDescription(): string {
    return this.loading ? this.loadingStateDescription : this.emptyStateDescription;
  }

  public get tableStateIcon(): string {
    return this.loading ? this.loadingStateIcon : this.emptyStateIcon;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pageSizeOptions']) {
      this.pageSize = this.pageSizeOptions[0] || 5;
    }

    if (changes['rows']) {
      if (changes['rows'].firstChange) {
        this.currentPage = 1;
        return;
      }

      const totalPages = this.rows.length === 0 ? 1 : Math.ceil(this.rows.length / this.pageSize);
      if (this.currentPage > totalPages) {
        this.currentPage = totalPages;
      }
    }
  }

  public alternarColapso(): void {
    if (!this.collapsible) {
      return;
    }
    this.collapsed = !this.collapsed;
  }

  public alterarTamanhoPagina(valor: string): void {
    const tamanho = Number(valor);
    if (!Number.isFinite(tamanho) || tamanho <= 0) {
      return;
    }

    this.pageSize = tamanho;
    this.currentPage = 1;
  }

  public paginaAnterior(): void {
    if (this.currentPage > 1) {
      this.currentPage -= 1;
    }
  }

  public proximaPagina(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage += 1;
    }
  }

  public get pagedRows(): DefaultDataTableRow[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.rows.slice(start, start + this.pageSize);
  }

  public get totalPages(): number {
    return this.rows.length === 0 ? 1 : Math.ceil(this.rows.length / this.pageSize);
  }

  public get rangeStart(): number {
    if (this.rows.length === 0) {
      return 0;
    }
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  public get rangeEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.rows.length);
  }

  public formatCell(value: DefaultDataTableCellValue): string {
    if (value === null || value === undefined || value === '') {
      return '-';
    }
    if (Array.isArray(value)) {
      return value.length > 0 ? value.join(', ') : '-';
    }
    if (typeof value === 'object') {
      return '-';
    }
    return String(value);
  }

  public getRiskClass(value: DefaultDataTableCellValue): string {
    const score = this.parseRiskValue(value);
    if (score >= 50) return 'risco-alto';
    if (score >= 30) return 'risco-medio';
    return 'risco-baixo';
  }

  public getRiskLabel(value: DefaultDataTableCellValue): string {
    const score = this.parseRiskValue(value);
    if (score >= 50) return 'Risco alto';
    if (score >= 30) return 'Risco medio';
    return 'Risco baixo';
  }

  private parseRiskValue(value: DefaultDataTableCellValue): number {
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : 0;
    }

    if (typeof value === 'string') {
      const parsed = Number(value.replace('%', '').replace(',', '.').trim());
      return Number.isFinite(parsed) ? parsed : 0;
    }

    return 0;
  }

  public asChipValues(value: DefaultDataTableCellValue): string[] {
    if (!Array.isArray(value)) {
      return [];
    }
    return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  }

  public asActions(value: DefaultDataTableCellValue): DefaultDataTableActionItem[] {
    if (!Array.isArray(value)) {
      return [];
    }
    return value.filter(
      (item): item is DefaultDataTableActionItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.icon === 'string' &&
        typeof item.label === 'string',
    );
  }

  public asSelectCell(value: DefaultDataTableCellValue): DefaultDataTableSelectCell | null {
    if (
      typeof value === 'object' &&
      value !== null &&
      !Array.isArray(value) &&
      'options' in value &&
      Array.isArray(value.options)
    ) {
      return value as DefaultDataTableSelectCell;
    }

    return null;
  }

  public getRowClass(row: DefaultDataTableRow): string | string[] | null {
    const rowClass = row['rowClass'];

    if (typeof rowClass === 'string') {
      return rowClass;
    }

    if (Array.isArray(rowClass)) {
      return rowClass.filter((value): value is string => typeof value === 'string' && value.trim().length > 0);
    }

    return null;
  }

  public dispararAcao(column: DefaultDataTableColumn, row: DefaultDataTableRow): void {
    this.actionClick.emit({ columnKey: column.key, row });
  }

  public dispararAcaoMultipla(
    column: DefaultDataTableColumn,
    row: DefaultDataTableRow,
    action: DefaultDataTableActionItem,
  ): void {
    if (action.disabled) {
      return;
    }

    this.actionClick.emit({ columnKey: column.key, row, action });
  }

  public dispararSelect(column: DefaultDataTableColumn, row: DefaultDataTableRow, value: string): void {
    this.selectChange.emit({ columnKey: column.key, row, value });
  }
}
