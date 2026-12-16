import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {SddrModel} from '../../../models/sddr/sddr-model';
import {SddrService} from './sddr.service';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';

export const sddrResolver: ResolveFn<SddrModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot) => {
  let sddrData = null;
    const json = localStorage.getItem(USER_STORAGE_KEY);
    const sddrService = inject(SddrService);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      const userId = sessionModel.userId;
      sddrData =  sddrService.getSddrByUserId(userId);
  }
    return sddrData;
}
