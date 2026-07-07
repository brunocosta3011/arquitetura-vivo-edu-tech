import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-skeleton-loader',
  template: `
    <div [ngStyle]="getMyStyles()" class="loader"></div>
  `,
  styleUrl: './skeleton-loader.component.scss',
  standalone: true,
  imports:[CommonModule]
})
export class SkeletonLoaderComponent {

  @Input() Cwidth: any;
  @Input() Cheight: any;
  @Input() circle: boolean = false; //INFO [Opcional] para elementos circular

  constructor() { }

  getMyStyles() {
    const myStyles = {
      'width': this.Cwidth || '100%',
      'height': this.Cheight || undefined,
      'border-radius': this.circle ? '50%' : undefined,
    };
    return myStyles;
  }
}
