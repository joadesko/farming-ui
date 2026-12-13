import {TestBed} from '@angular/core/testing';
import {ActivatedRouteSnapshot, RouterStateSnapshot} from '@angular/router';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SddrService} from './sddr.service';
import {currentSddrResolver} from './current-sddr.resolver';

describe('currentSddrResolver', () => {
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;
  let service: jasmine.SpyObj<SddrService>;

  beforeEach(() => {
    service = jasmine.createSpyObj('SddrService', ['getSddrByUserId']);
    TestBed.configureTestingModule({providers: [{provide: SddrService, useValue: service}]});
    spyOn(localStorage, 'getItem');
  });

  it('resolves the SDDR associated with the session user', async () => {
    (localStorage.getItem as jasmine.Spy).and.returnValue(JSON.stringify({userId: 'user-123'}));
    service.getSddrByUserId.and.resolveTo({id: 12} as any);
    const result = TestBed.runInInjectionContext(() => currentSddrResolver(route, state));
    expect(await result).toEqual(jasmine.objectContaining({id: 12}));
    expect(localStorage.getItem).toHaveBeenCalledWith(USER_STORAGE_KEY);
    expect(service.getSddrByUserId).toHaveBeenCalledWith('user-123');
  });

  it('returns null for an invalid session without calling the backend', () => {
    (localStorage.getItem as jasmine.Spy).and.returnValue('{invalid');
    expect(TestBed.runInInjectionContext(() => currentSddrResolver(route, state))).toBeNull();
    expect(service.getSddrByUserId).not.toHaveBeenCalled();
  });
});