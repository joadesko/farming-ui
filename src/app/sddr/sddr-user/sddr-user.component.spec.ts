import {TestBed} from '@angular/core/testing';
import {ActivatedRoute} from '@angular/router';
import {SddrUserComponent} from './sddr-user.component';
import {SddrUserService} from '../../shared/services/sddr/sddr-user.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {SddrUserModel} from '../../models/sddr/sddr-user.model';
import {TranslateModule, TranslateService} from '@ngx-translate/core';
import {provideNoopAnimations} from '@angular/platform-browser/animations';
import french from '../../../assets/i18n/app_fr.json';
import english from '../../../assets/i18n/app_en.json';

describe('SddrUserComponent', () => {
  let component: SddrUserComponent;
  let service: jasmine.SpyObj<SddrUserService>;

  beforeEach(() => {
    service = jasmine.createSpyObj('SddrUserService', ['getAdmin', 'createAdmin', 'updateAdmin']);
    TestBed.configureTestingModule({providers: [
      {provide: ActivatedRoute, useValue: {parent: {snapshot: {data: {sddrData: {id: 12}}}}}},
      {provide: SddrUserService, useValue: service},
      {provide: ErrorHandlerService, useValue: {handle: jasmine.createSpy('handle')}}
    ]});
    component = TestBed.runInInjectionContext(() => new SddrUserComponent());
    component.ngOnInit();
  });

  it('does not save without a SDDR or valid form', async () => {
    await component.save();
    component.sddrId = null;
    component.form.setValue({firstName: 'A', lastName: 'B', cni: 'C', mainMobilePhone: '1'});
    await component.save();
    expect(service.createAdmin).not.toHaveBeenCalled();
  });

  it('loads and updates an administrator without discarding other fields', async () => {
    const user = new SddrUserModel(12, 'id', 'A', 'B');
    user.placeOfBirth = 'Dakar';
    service.getAdmin.and.resolveTo(user);
    service.updateAdmin.and.resolveTo(user);
    component.lookupId.setValue('id');
    await component.lookup();
    component.form.patchValue({cni: 'C', mainMobilePhone: '1'});
    await component.save();
    expect(service.getAdmin).toHaveBeenCalledWith(12, 'id');
    expect(service.updateAdmin).toHaveBeenCalledWith(jasmine.objectContaining({sddrId: 12, userId: 'id', placeOfBirth: 'Dakar'}));
  });

  it('does not retain an earlier administrator after an unsuccessful lookup', async () => {
    component.user = new SddrUserModel(12, 'old');
    service.getAdmin.and.resolveTo(null);
    component.lookupId.setValue('missing');
    await component.lookup();
    expect(component.user).toBeNull();
    expect(component.message).toBe('app.sddr-user.not-found');
  });
});

describe('SddrUserComponent translations', () => {
  it('renders the list limitation and status in both languages', async () => {
    await TestBed.configureTestingModule({
      imports: [SddrUserComponent, TranslateModule.forRoot()],
      providers: [
        provideNoopAnimations(),
        {provide: ActivatedRoute, useValue: {parent: {snapshot: {data: {sddrData: {id: 12}}}}}},
        {provide: SddrUserService, useValue: {}},
        {provide: ErrorHandlerService, useValue: {handle: () => {}}}
      ]
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('fr', french);
    translate.setTranslation('en', english);
    translate.use('fr');
    const fixture = TestBed.createComponent(SddrUserComponent);
    fixture.componentInstance.message = 'app.sddr-user.not-found';
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('La liste complète des utilisateurs est indisponible');
    expect(fixture.nativeElement.textContent).toContain('Administrateur introuvable');
    translate.use('en');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('The complete user list is unavailable');
    expect(fixture.nativeElement.textContent).toContain('Administrator not found');
    expect(fixture.nativeElement.textContent).toContain('Create administrator');
  });
});