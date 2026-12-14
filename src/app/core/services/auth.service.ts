import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, finalize, Observable, of, tap, throwError } from 'rxjs';
import { RegisterUser, User } from '../../models/user.model';
import { API_URL } from '../config/api.config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly userSubject = new BehaviorSubject<User | null>(null);
  readonly currentUser$ = this.userSubject.asObservable();
  get currentUser(): User | null {
    return this.userSubject.value;
  }
  get isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  login(email: string, password: string): Observable<User> {
    return this.http.post<User>(`${API_URL}/auth/login`, { email, password }).pipe(
      tap((user) => this.userSubject.next(user)),
      catchError((error) => this.asError(error)),
    );
  }

  register(details: RegisterUser): Observable<User> {
    return this.http.post<User>(`${API_URL}/auth/register`, details).pipe(
      tap((user) => {
        if (user.role === 'CUSTOMER') this.userSubject.next(user);
      }),
      catchError((error) => this.asError(error)),
    );
  }

  restoreSession(): Observable<User | null> {
    if (this.currentUser) return of(this.currentUser);
    return this.http.get<User>(`${API_URL}/auth/me`).pipe(
      tap((user) => this.userSubject.next(user)),
      catchError(() => {
        this.userSubject.next(null);
        return of(null);
      }),
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${API_URL}/auth/logout`, {}).pipe(
      catchError(() => of(void 0)),
      finalize(() => this.userSubject.next(null)),
    );
  }

  private asError(error: HttpErrorResponse): Observable<never> {
    const message =
      error.error?.message ||
      'The request could not be completed. Check that the backend is running on port 8080.';
    return throwError(() => new Error(message));
  }
}
