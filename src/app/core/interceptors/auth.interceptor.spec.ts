import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { API_URL } from '../config/api.config';

describe('authInterceptor', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    }),
  );
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('sendsSessionCookie_forApiRequests_withoutAuthorizationHeader', () => {
    const http = TestBed.inject(HttpTestingController);
    TestBed.inject(HttpClient).get(`${API_URL}/auth/me`).subscribe();
    const request = http.expectOne(`${API_URL}/auth/me`);
    expect(request.request.withCredentials).toBeTrue();
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({});
  });
});
