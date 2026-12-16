import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {SddrModel} from '../../../models/sddr/sddr-model';
import {SddrService} from './sddr.service';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';

export const sddrResolver: ResolveFn<SddrModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot) => {
  const sddrId = route.paramMap.get("sddrId");
  if (!sddrId) {
    return null;
  }
  const sddrService = inject(SddrService);
  return sddrService.getSddrById(sddrId);
  }



export const sddrUserResolver: ResolveFn<SddrModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot) => {
  let sddrUserData = null;
    const json = localStorage.getItem(USER_STORAGE_KEY);
    const sddrService = inject(SddrService);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      const userId = sessionModel.userId;
      sddrUserData =  sddrService.getSddrByUserId(userId);
  }
    return sddrUserData;
}
