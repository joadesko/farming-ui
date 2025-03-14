import {ActivatedRouteSnapshot, CanActivateFn, Router, RouterState, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {AccountService} from '../services/account/account.service';

export const isUserAuthenticated: CanActivateFn =
  (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    const  accountService = inject(AccountService);
    const router = inject(Router);

    if (accountService.isLoggedIn()) {
      return true;
    } else {
      return router.parseUrl('/login');

    }
  }
