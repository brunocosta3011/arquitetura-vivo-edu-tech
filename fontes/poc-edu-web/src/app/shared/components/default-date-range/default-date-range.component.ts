import { CommonModule, formatDate } from '@angular/common';
import {
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  Component,
  Input,
  LOCALE_ID,
  ViewChild,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  MatDatepickerModule,
  MatDateRangePicker,
} from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { DefaultDateRangeCalendarHeaderComponent } from './default-date-range-calendar-header.component';

export interface DefaultDateRangeValue {
  start: Date | null;
  end: Date | null;
}

@Component({
  selector: 'app-default-date-range',
  standalone: true,
  imports: [CommonModule, MatDatepickerModule, MatInputModule, MatNativeDateModule],
  templateUrl: './default-date-range.component.html',
  styleUrl: './default-date-range.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DefaultDateRangeComponent),
      multi: true,
    },
  ],
})
export class DefaultDateRangeComponent implements ControlValueAccessor {
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  @Input() placeholder = 'Período';
  @Input() ariaLabel?: string;

  @ViewChild(MatDateRangePicker) private picker?: MatDateRangePicker<Date>;

  protected value: DefaultDateRangeValue = { start: null, end: null };
  protected isDisabled = false;
  protected readonly calendarHeaderComponent = DefaultDateRangeCalendarHeaderComponent;

  private readonly locale = inject(LOCALE_ID, { optional: true }) ?? 'pt-BR';
  private onChange: (value: DefaultDateRangeValue) => void = () => {};
  private onTouched: () => void = () => {};

  protected get displayValue(): string {
    const { start, end } = this.value;

    if (!start && !end) {
      return this.placeholder;
    }

    if (start && end) {
      return `${this.format(start)} - ${this.format(end)}`;
    }

    return this.format(start || end);
  }

  protected get hasValue(): boolean {
    return Boolean(this.value.start || this.value.end);
  }

  writeValue(value: DefaultDateRangeValue | null): void {
    this.value = value ?? { start: null, end: null };
    this.changeDetectorRef.markForCheck();
  }

  registerOnChange(fn: (value: DefaultDateRangeValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
    this.changeDetectorRef.markForCheck();
  }

  protected openPicker(): void {
    if (this.isDisabled) {
      return;
    }

    this.picker?.open();
    this.onTouched();
  }

  protected updateStart(date: Date | null): void {
    this.value = { ...this.value, start: date };
    this.onChange(this.value);
  }

  protected updateEnd(date: Date | null): void {
    this.value = { ...this.value, end: date };
    this.onChange(this.value);
  }

  protected clear(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    this.value = { start: null, end: null };
    this.onChange(this.value);
    this.onTouched();
    this.picker?.close();
    this.changeDetectorRef.markForCheck();
  }

  private format(date: Date | null | undefined): string {
    return date ? formatDate(date, 'dd/MM/yyyy', this.locale) : '';
  }
}
