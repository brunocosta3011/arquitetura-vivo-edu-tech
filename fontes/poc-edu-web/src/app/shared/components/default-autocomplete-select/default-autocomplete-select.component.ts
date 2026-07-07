import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  HostListener,
  Input,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface DefaultAutocompleteOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-default-autocomplete-select',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './default-autocomplete-select.component.html',
  styleUrl: './default-autocomplete-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DefaultAutocompleteSelectComponent),
      multi: true,
    },
  ],
})
export class DefaultAutocompleteSelectComponent implements ControlValueAccessor {
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  @Input() placeholder = 'Selecione';
  @Input() options: DefaultAutocompleteOption[] = [];
  @Input() ariaLabel?: string;
  @Input() emptyStateText = 'Nenhuma opção encontrada';

  protected value = '';
  protected isDisabled = false;
  protected isOpen = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected get filteredOptions(): DefaultAutocompleteOption[] {
    const searchTerm = this.normalize(this.value);
    if (!searchTerm) {
      return this.options;
    }

    return this.options.filter((option) => {
      const label = this.normalize(option.label);
      const value = this.normalize(option.value);
      return label.includes(searchTerm) || value.includes(searchTerm);
    });
  }

  writeValue(value: string | null): void {
    this.value = value ?? '';
    this.changeDetectorRef.markForCheck();
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
    if (isDisabled) {
      this.isOpen = false;
    }
    this.changeDetectorRef.markForCheck();
  }

  protected handleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.isOpen = true;
    this.onChange(this.value);
  }

  protected handleFocus(): void {
    if (this.isDisabled) {
      return;
    }

    this.isOpen = true;
    this.changeDetectorRef.markForCheck();
  }

  protected handleBlur(): void {
    this.onTouched();
    window.setTimeout(() => {
      this.isOpen = false;
      this.changeDetectorRef.markForCheck();
    }, 120);
  }

  protected selectOption(option: DefaultAutocompleteOption): void {
    this.value = option.value;
    this.isOpen = false;
    this.onChange(option.value);
    this.onTouched();
    this.changeDetectorRef.markForCheck();
  }

  protected limparValor(): void {
    this.value = '';
    this.isOpen = true;
    this.onChange('');
    this.changeDetectorRef.markForCheck();
  }

  @HostListener('keydown.escape')
  protected handleEscape(): void {
    this.isOpen = false;
    this.changeDetectorRef.markForCheck();
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}
