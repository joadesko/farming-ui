import {TestBed} from '@angular/core/testing';
import {Router} from '@angular/router';
import {Subject} from 'rxjs';
import {LoginComponent} from './login.component';
import {ProfileEnum} from '../models/enums/profile.enum';
import {AccountService} from '../shared/services/account/account.service';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {LoadingService} from '../shared/services/loading/loading.service';

describe('LoginComponent', () => {
  const account = {login: jasmine.createSpy('login')};
  const router = {navigate: jasmine.createSpy('navigate').and.resolveTo(true)};

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        {provide: AccountService, useValue: account},
        {provide: Router, useValue: router},
        {provide: ErrorHandlerService, useValue: {handle: () => {}}},
        {provide: LoadingService, useValue: {loadingStatusSub: new Subject(), initLoadingCount: () => {}}},
      ],
    })
    .overrideComponent(LoginComponent, {set: {template: '', imports: []}})
    .compileComponents();
    router.navigate.calls.reset();
  });

  it('should create', () => {
    expect(TestBed.createComponent(LoginComponent).componentInstance).toBeTruthy();
  });

  it('navigates to the space for the authenticated profile', async () => {
    const component = TestBed.createComponent(LoginComponent).componentInstance;
    component.loginForm.setValue({username: 'user', password: 'password'});
    for (const [profileCode, destination] of [
      [ProfileEnum.SDDR_USER, '/sddr'],
      [ProfileEnum.SDDR_ADMIN, '/sddr'],
      [ProfileEnum.SDDR_SUPER_ADMIN, '/sddr'],
      [ProfileEnum.DIRECTION_USER, '/direction'],
      [ProfileEnum.DIRECTION_ADMIN, '/direction'],
      [ProfileEnum.DIRECTION_SUPER_ADMIN, '/direction'],
      [ProfileEnum.PRODUCER, '/'],
    ]) {
      account.login.and.resolveTo({profileCode});
      await component.login();
      expect(router.navigate).toHaveBeenCalledWith([destination]);
    }
  });
});
