import { NotificationService } from '../../core/services/notification.service';
import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private readonly notifications = inject(NotificationService);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly route = inject(ActivatedRoute);
  readonly form = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      mobile: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      role: this.fb.nonNullable.control<'CUSTOMER' | 'VENDOR'>('CUSTOMER'),
      sellingProducts: [''],
    },
    {
      validators: (group: AbstractControl) =>
        group.get('password')?.value === group.get('confirmPassword')?.value
          ? null
          : { passwordMismatch: true },
    },
  );
  loading = false;

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading = true;
    const {
      confirmPassword: _confirmPassword,
      sellingProducts,
      ...details
    } = this.form.getRawValue();
    const payload = {
      ...details,
      sellingProducts:
        details.role === 'VENDOR'
          ? sellingProducts
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean)
          : [],
    };
    this.auth.register(payload).subscribe({
      next: (user) => {
        if (user.role === 'VENDOR') {
          this.loading = false;
          this.notifications.success('Your vendor application is submitted and pending admin approval.');
          return;
        }
        this.notifications.success('Your account has been created.');
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        this.router.navigateByUrl(returnUrl || '/profile');
      },
      error: (error: Error) => {
        this.loading = false;
        this.notifications.error(error.message || 'Could not create your account. Try again.');
      },
    });
  }
}
