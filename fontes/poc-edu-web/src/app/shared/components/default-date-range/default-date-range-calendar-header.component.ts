import { CommonModule, formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  LOCALE_ID,
  inject,
} from '@angular/core';
import { DateAdapter } from '@angular/material/core';
import { MatCalendar } from '@angular/material/datepicker';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

type CalendarRangeValue = {
  start?: Date | null;
  end?: Date | null;
} | null;

@Component({
  selector: 'app-default-date-range-calendar-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './default-date-range-calendar-header.component.html',
  styleUrl: './default-date-range-calendar-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DefaultDateRangeCalendarHeaderComponent {
  private readonly calendar = inject(MatCalendar<Date>);
  private readonly dateAdapter = inject(DateAdapter<Date>);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly locale = inject(LOCALE_ID, { optional: true }) ?? 'pt-BR';

  constructor() {
    this.calendar.stateChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.changeDetectorRef.markForCheck());
  }

  protected get headlineYear(): string {
    return formatDate(this.referenceDate, 'yyyy', this.locale);
  }

  protected get headlineDate(): string {
    return this.capitalize(formatDate(this.referenceDate, "EEE, d 'de' MMM", this.locale));
  }

  protected get periodLabel(): string {
    return this.capitalize(formatDate(this.calendar.activeDate, 'MMMM yyyy', this.locale));
  }

  protected previousClicked(): void {
    this.calendar.activeDate = this.dateAdapter.addCalendarMonths(this.calendar.activeDate, -1);
  }

  protected nextClicked(): void {
    this.calendar.activeDate = this.dateAdapter.addCalendarMonths(this.calendar.activeDate, 1);
  }

  private get referenceDate(): Date {
    const selected = this.calendar.selected as Date | CalendarRangeValue;

    if (selected instanceof Date) {
      return selected;
    }

    if (selected?.end instanceof Date) {
      return selected.end;
    }

    if (selected?.start instanceof Date) {
      return selected.start;
    }

    return this.calendar.activeDate;
  }

  private capitalize(value: string): string {
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
  }
}
