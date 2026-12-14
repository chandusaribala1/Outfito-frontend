import { AsyncPipe, NgTemplateOutlet } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [AsyncPipe, NgTemplateOutlet, RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent implements OnInit {
  readonly currentUser$ = inject(AuthService).currentUser$;
  private readonly auth = inject(AuthService);
  sessionChecked = false;
  ngOnInit(): void {
    this.auth.restoreSession().subscribe(() => (this.sessionChecked = true));
  }
}
