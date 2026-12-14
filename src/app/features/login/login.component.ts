import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly route = inject(ActivatedRoute);
  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  message = '';
  errorMessage = '';
  loading = false;

  ngOnInit(): void {
    this.auth.restoreSession().subscribe((user) => {
      if (!user) return;
      const target =
        user.role === 'ADMIN'
          ? '/admin'
          : user.role === 'VENDOR'
            ? user.vendorStatus === 'APPROVED'
              ? '/vendor'
              : '/vendor/status'
            : this.route.snapshot.queryParamMap.get('returnUrl') || '/profile';
      this.router.navigateByUrl(target);
    });
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.login(this.form.getRawValue().email, this.form.getRawValue().password).subscribe({
      next: (user) => {
        this.loading = false;
        this.message = 'You’re signed in.';
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const dashboard =
          user.role === 'ADMIN'
            ? '/admin'
            : user.role === 'VENDOR'
              ? user.vendorStatus === 'APPROVED'
                ? '/vendor'
                : '/vendor/status'
              : returnUrl || '/profile';
        this.router.navigateByUrl(dashboard);
      },
      error: (error: Error) => {
        this.loading = false;
        this.errorMessage = error.message || 'Could not sign in. Try again.';
      },
    });
  }
}
