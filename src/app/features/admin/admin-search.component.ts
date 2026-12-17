import { Component, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

@Component({
  selector: 'app-admin-search',
  template: `<input #field type="search" [placeholder]="hint()" [attr.aria-label]="hint()"
    (input)="terms.next(field.value.trim().toLowerCase())" />`,
})
export class AdminSearchComponent {
  readonly hint = input.required<string>();
  readonly search = output<string>();
  readonly terms = new Subject<string>();

  constructor() {
    this.terms.pipe(debounceTime(220), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(term => this.search.emit(term));
  }
}
