import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-action-button',
  standalone: true,
  template: `<button [type]="type" [class]="variant" [disabled]="disabled" (click)="clicked.emit()">
    {{ label }}
  </button>`,
  styles: [
    `
      button {
        cursor: pointer;
      }
      button:disabled {
        cursor: wait;
        opacity: 0.6;
      }
    `,
  ],
})
export class ActionButtonComponent {
  @Input() label = '';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() variant = 'outline-button';
  @Input() disabled = false;
  @Output() clicked = new EventEmitter<void>();
}
