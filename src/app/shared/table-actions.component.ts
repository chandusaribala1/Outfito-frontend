import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface TableAction {
  key: string;
  label: string;
  variant?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-table-actions',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="table-actions">
    <button
      *ngFor="let item of actions"
      type="button"
      [class]="item.variant || actionVariant(item.key)"
      [disabled]="item.disabled"
      (click)="selected.emit(item.key)"
    >
      {{ item.label }}
    </button>
  </div>`,
  styles: [
    `
      :host {
        display: block;
      }
      .table-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
      }
      .table-actions button {
        cursor: pointer;
      }
    `,
  ],
})
export class TableActionsComponent {
  @Input() actions: TableAction[] = [];
  @Output() selected = new EventEmitter<string>();

  actionVariant(key: string): string {
    return key.toLowerCase() === 'delete' ? 'danger-button' : 'outline-button';
  }
}
