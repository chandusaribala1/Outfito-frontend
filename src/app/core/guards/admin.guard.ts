import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const allow = (user: { role?: string; vendorStatus?: string | null } | null) => {
    if (user?.role === 'ADMIN') return true;
    if (user?.role === 'VENDOR')
      return router.parseUrl(user.vendorStatus === 'APPROVED' ? '/vendor' : '/vendor/status');
    return user
      ? router.parseUrl('/')
      : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  };
  return auth.currentUser ? allow(auth.currentUser) : auth.restoreSession().pipe(map(allow));
};
