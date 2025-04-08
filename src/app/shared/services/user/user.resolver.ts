import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {UserModel} from '../../../models/user/user.model';
import {UserService} from './user.service';

export const userResolver: ResolveFn<UserModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot,) => {
  const userId = route.paramMap.get("userId");
  if (!userId) {
    return null;
  }
  const userService = inject(UserService);
  return userService.getUserById(userId);
  }
