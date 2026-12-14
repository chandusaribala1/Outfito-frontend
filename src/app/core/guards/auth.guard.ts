import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { User } from '../../models/user.model';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const decide = (user: User | null) => {
    if (user?.role === 'CUSTOMER') return true;
    if (user)
      return router.parseUrl(
        user.role === 'ADMIN'
          ? '/admin'
          : user.vendorStatus === 'APPROVED'
            ? '/vendor'
            : '/vendor/status',
      );
    return state.url.includes('loginRequired=1')
      ? true
      : router.createUrlTree(['/checkout'], { queryParams: { loginRequired: '1' } });
  };
  if (auth.currentUser) return decide(auth.currentUser);
  // Ask the backend whether this browser still has an active session before protecting checkout.
  return auth.restoreSession().pipe(map(decide));
};
