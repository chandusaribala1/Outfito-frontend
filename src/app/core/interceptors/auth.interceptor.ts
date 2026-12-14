import { HttpInterceptorFn } from '@angular/common/http';
import { API_URL } from '../config/api.config';
//http req and res -enables sending session cookies
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(API_URL)) return next(request);
  return next(request.clone({ withCredentials: true }));
};
