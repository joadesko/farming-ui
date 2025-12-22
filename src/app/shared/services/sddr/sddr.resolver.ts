import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {SddrModel} from '../../../models/sddr/sddr-model';
import {SddrService} from './sddr.service';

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
