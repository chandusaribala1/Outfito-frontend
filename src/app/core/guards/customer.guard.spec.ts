import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RedirectCommand, Router,
  RouterStateSnapshot } from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { customerGuard } from './role.guard';

describe('Customer shopping routes', () => {
  async function check(url: string, authenticated = false) {
    const auth = {
      currentUser: authenticated ? { role: 'CUSTOMER' } : null,
      restoreSession: jasmine.createSpy().and.returnValue(of(null)),
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    const router = TestBed.inject(Router);
    const route = {
      routeConfig: { path: url.split('?')[0].slice(1) },
      queryParamMap: router.parseUrl(url).queryParamMap,
    } as ActivatedRouteSnapshot;
    const result = TestBed.runInInjectionContext(() =>
      customerGuard(route, { url } as RouterStateSnapshot));
    return isObservable(result) ? firstValueFrom(result) : result;
  }

  for (const url of ['/cart', '/profile?tab=wishlist']) {
    it('alerts guests and preserves ' + url, async () => {
      const alert = spyOn(window, 'alert');
      const result = await check(url) as RedirectCommand;
      expect(alert).toHaveBeenCalledOnceWith('Please log in to Outfito to continue.');
      expect(result.redirectTo.toString().split('?')[0]).toBe('/login');
      expect(result.redirectTo.queryParams['returnUrl']).toBe(url);
    });

    it('allows signed-in customers to open ' + url, async () => {
      const alert = spyOn(window, 'alert');
      expect(await check(url, true)).toBeTrue();
      expect(alert).not.toHaveBeenCalled();
    });
  }
});
