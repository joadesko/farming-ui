import {HttpErrorResponse, HttpInterceptorFn} from '@angular/common/http';
import {Router} from '@angular/router';
import {inject} from '@angular/core';
import {USER_STORAGE_KEY} from '../../models/account/login.model';
import {SessionModel} from '../../models/account/session.model';
import {catchError, throwError} from 'rxjs';
import {AccountService} from '../services/account/account.service';

export const authenticationInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const session = loadUserFromStorage();
  const accountService = inject(AccountService);


  if (session) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${session.accessToken}`
      }
    });
  }
  return next(req).pipe(
    catchError((error) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        accountService.logout().then(() => console.log("Session logged out"));
      }
      return throwError(() => error);
    })
  );

};

function loadUserFromStorage() : SessionModel | null {
  const json = localStorage.getItem(USER_STORAGE_KEY);
  if(json){
    return JSON.parse(json);
  }
  return null;
}

