import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router, UrlTree } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { User } from '../../models/user.model';

function dashboardFor(user: User): string {
  if (user.role === 'ADMIN') return '/admin';
  if (user.role === 'VENDOR')
    return user.vendorStatus === 'APPROVED' ? '/vendor' : '/vendor/status';
  return '/';
}

function withUser(allow: (user: User | null) => boolean | UrlTree | RedirectCommand) {
  const auth = inject(AuthService);
  const decide = (user: User | null) => allow(user);
  if (auth.currentUser) return decide(auth.currentUser);
  return auth.restoreSession().pipe(map(decide));
}

export const landingGuard: CanActivateFn = () => {
  const router = inject(Router);
  return withUser((user) =>
    user && user.role !== 'CUSTOMER' ? router.parseUrl(dashboardFor(user)) : true,
  );
};

export const shopGuard: CanActivateFn = () => {
  const router = inject(Router);
  return withUser((user) =>
    !user || user.role === 'CUSTOMER' ? true : router.parseUrl(dashboardFor(user)),
  );
};

export const customerGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  return withUser(user => {
    if (user) return user.role === 'CUSTOMER' || router.parseUrl(dashboardFor(user));
    if (route.routeConfig?.path === 'cart' || route.queryParamMap.get('tab') === 'wishlist') {
      window.alert('Please log in to Outfito to continue.');
    }
    return new RedirectCommand(
      router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }),
      { info: { guestChecked: true } },
    );
  });
};

export const vendorStatusGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  return withUser((user) =>
    user?.role === 'VENDOR'
      ? true
      : user
        ? router.parseUrl(dashboardFor(user))
        : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }),
  );
};

export const vendorApprovedGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  return withUser((user) =>
    user?.role === 'VENDOR'
      ? user.vendorStatus === 'APPROVED'
        ? true
        : router.parseUrl('/vendor/status')
      : user
        ? router.parseUrl(dashboardFor(user))
        : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }),
  );
};
