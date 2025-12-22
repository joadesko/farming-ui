import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {DirectionService} from './direction.service';
import {DirectionModel} from '../../../models/direction/direction.model';

export const directionResolver: ResolveFn<DirectionModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot) => {
  let directionData = null;
    const json = localStorage.getItem(USER_STORAGE_KEY);
    const directionService = inject(DirectionService);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      const userId = sessionModel.userId;
      directionData =  directionService.retrieveDirection(userId);
  }
    return directionData;
}
