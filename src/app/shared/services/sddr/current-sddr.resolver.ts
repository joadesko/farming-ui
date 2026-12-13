import {inject} from '@angular/core';
import {ResolveFn} from '@angular/router';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {SddrModel} from '../../../models/sddr/sddr-model';
import {SddrService} from './sddr.service';

export const currentSddrResolver: ResolveFn<SddrModel | null> = () => {
  const json = localStorage.getItem(USER_STORAGE_KEY);
  if (!json) {
    return null;
  }
  try {
    const session = JSON.parse(json) as SessionModel | null;
    return session?.userId ? inject(SddrService).getSddrByUserId(session.userId) : null;
  } catch {
    return null;
  }
};