import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { API_URL } from '../config/api.config';

describe('AuthService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }),
  );
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('login_setsCurrentUser_withoutWritingBrowserStorage', () => {
    const storageWrite = spyOn(Storage.prototype, 'setItem');
    const service = TestBed.inject(AuthService);
    const user = { id: 1, fullName: 'Shopper', email: 'shopper@example.com', mobile: '9876543210' };
    service
      .login('shopper@example.com', 'password123')
      .subscribe((result) => expect(result).toEqual(user));
    TestBed.inject(HttpTestingController).expectOne(`${API_URL}/auth/login`).flush(user);
    expect(service.currentUser).toEqual(user);
    expect(storageWrite).not.toHaveBeenCalled();
  });
});
