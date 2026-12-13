import {Component, signal} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {RouterOutlet} from '@angular/router';
import {TranslateService} from '@ngx-translate/core';
import {Subject} from 'rxjs';
import {AppComponent} from './app.component';
import {ProfileEnum} from './models/enums/profile.enum';
import {SessionModel} from './models/account/session.model';
import {AccountService} from './shared/services/account/account.service';
import {AppConfigService} from './shared/services/app-config/app-config.service';

@Component({selector: 'app-direction-header', standalone: true, template: ''})
class DirectionHeaderStub {}
@Component({selector: 'app-sddr-header', standalone: true, template: ''})
class SddrHeaderStub {}
@Component({selector: 'app-company-header', standalone: true, template: ''})
class CompanyHeaderStub {}
@Component({selector: 'app-other-profile-header', standalone: true, template: ''})
class OtherHeaderStub {}

describe('AppComponent', () => {
  const session = signal<SessionModel | null>(null);

  beforeEach(async () => {
    session.set(null);
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        {provide: AccountService, useValue: {session: session.asReadonly()}},
        {provide: AppConfigService, useValue: {setCurrentLanguage: () => {}}},
        {provide: TranslateService, useValue: {onLangChange: new Subject()}},
      ],
    }).overrideComponent(AppComponent, {
      set: {imports: [RouterOutlet, DirectionHeaderStub, SddrHeaderStub, CompanyHeaderStub, OtherHeaderStub]},
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('updates the header when the session changes without reloading', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-other-profile-header')).not.toBeNull();

    const user = {userId: '1', grant: [], accessToken: 'token', tokenType: 'Bearer'};
    session.set({...user, profileCode: ProfileEnum.SDDR_USER});
    fixture.detectChanges();
    expect(compiled.querySelector('app-sddr-header')).not.toBeNull();
    expect(compiled.querySelector('app-other-profile-header')).toBeNull();

    session.set({...user, profileCode: ProfileEnum.DIRECTION_USER});
    fixture.detectChanges();
    expect(compiled.querySelector('app-direction-header')).not.toBeNull();
    expect(compiled.querySelector('app-sddr-header')).toBeNull();

    session.set(null);
    fixture.detectChanges();
    expect(compiled.querySelector('app-other-profile-header')).not.toBeNull();
    expect(compiled.querySelector('app-direction-header')).toBeNull();
  });
});
