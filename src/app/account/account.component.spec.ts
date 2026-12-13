import {Component} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {provideNoopAnimations} from '@angular/platform-browser/animations';
import {By} from '@angular/platform-browser';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {TranslateModule} from '@ngx-translate/core';
import {Subject} from 'rxjs';
import {AccountComponent} from './account.component';
import {SignUpComponent} from '../sign-up/sign-up.component';
import {AccountService} from '../shared/services/account/account.service';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {LoadingService} from '../shared/services/loading/loading.service';

@Component({selector: 'app-login', standalone: true, template: ''})
class LoginStub {}

describe('AccountComponent', () => {
  const account = {signUp: jasmine.createSpy('signUp')};

  beforeEach(async () => {
    account.signUp.calls.reset();
    await TestBed.configureTestingModule({
      imports: [AccountComponent, TranslateModule.forRoot()],
      providers: [
        provideNoopAnimations(),
        {provide: AccountService, useValue: account},
        {provide: ErrorHandlerService, useValue: {handle: () => {}}},
        {provide: LoadingService, useValue: {loadingStatusSub: new Subject(), initLoadingCount: () => {}, decrementLoadingCount: () => {}}},
      ],
    })
      .overrideComponent(AccountComponent, {set: {imports: [MatTab, MatTabGroup, LoginStub, SignUpComponent, TranslateModule]}})
      .overrideComponent(SignUpComponent, {set: {template: '', imports: []}})
      .compileComponents();
  });

  it('affiche la connexion après une activation réussie', async () => {
    const fixture = TestBed.createComponent(AccountComponent);
    fixture.detectChanges();
    fixture.componentInstance.selectedIndex = 1;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const child = fixture.debugElement.query(By.directive(SignUpComponent)).componentInstance as SignUpComponent;
    child.signUpForm.setValue({mainMobilePhone: '770000000', cni: '123', newPassword: 'password', confirmPassword: 'password'});
    account.signUp.and.resolveTo();
    await child.signUp();
    expect(account.signUp).toHaveBeenCalled();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedIndex).toBe(0);
    expect(fixture.nativeElement.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toContain('app.account.login.form.title');
  });

  it('reste sur activation si le service retourne une erreur', async () => {
    const fixture = TestBed.createComponent(AccountComponent);
    fixture.detectChanges();
    fixture.componentInstance.selectedIndex = 1;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const child = fixture.debugElement.query(By.directive(SignUpComponent)).componentInstance as SignUpComponent;
    child.signUpForm.setValue({mainMobilePhone: '770000000', cni: '123', newPassword: 'password', confirmPassword: 'password'});
    account.signUp.and.rejectWith({error: {errorCode: 'ACCOUNT001'}});
    await child.signUp();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedIndex).toBe(1);
    expect(child.errors.length).toBe(1);
  });
});
