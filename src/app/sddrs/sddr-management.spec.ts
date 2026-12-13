import {TestBed} from '@angular/core/testing';
import {FormBuilder, FormGroupDirective} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {MatStepper} from '@angular/material/stepper';
import {BehaviorSubject, of} from 'rxjs';
import {SddrDetailComponent} from './sddr-detail/sddr-detail.component';
import {SddrAdminComponent} from './sddr-admin/sddr-admin.component';
import {SddrComponent} from './sddr.component';
import {SddrService} from '../shared/services/sddr/sddr.service';
import {SddrUserService} from '../shared/services/sddr/sddr-user.service';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {LoadingService} from '../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {SddrModel} from '../models/sddr/sddr-model';
import {SddrUserModel} from '../models/sddr/sddr-user.model';

describe('Gestion des SDDR', () => {
  let sddrService: jasmine.SpyObj<SddrService>;
  let userService: jasmine.SpyObj<SddrUserService>;
  let errorHandler: jasmine.SpyObj<ErrorHandlerService>;
  let sddr: SddrModel;

  beforeEach(() => {
    sddr = new SddrModel(12, 'Original', {mainMobilePhone: '123'} as any, {city: 'Dakar'} as any, [{id: 1, name: 'Dakar'}] as any);
    sddrService = jasmine.createSpyObj('SddrService', ['updateSddr', 'retrieveSddr']);
    userService = jasmine.createSpyObj('SddrUserService', ['retrieveSddrAdminUser', 'updateSddrSuperAdminUser', 'createSddrSuperAdminUser']);
    errorHandler = jasmine.createSpyObj('ErrorHandlerService', ['handle']);
    errorHandler.handle.and.returnValue(of([]));
    sddrService.updateSddr.and.resolveTo(sddr);
    TestBed.configureTestingModule({providers: [
      FormBuilder,
      {provide: FormGroupDirective, useValue: {form: new FormBuilder().group({})}},
      {provide: ActivatedRoute, useValue: {snapshot: {data: {sddrData: sddr}}}},
      {provide: Router, useValue: {navigate: jasmine.createSpy().and.resolveTo(true)}},
      {provide: MatStepper, useValue: {next: jasmine.createSpy(), previous: jasmine.createSpy()}},
      {provide: SddrService, useValue: sddrService},
      {provide: SddrUserService, useValue: userService},
      {provide: ErrorHandlerService, useValue: errorHandler},
      {provide: LoadingService, useValue: {loadingStatusSub: new BehaviorSubject(LoadingStatusEnum.SUCCESS), initLoadingCount() {}, decrementLoadingCount() {}}}
    ]});
  });

  it('préserve contact et adresse lors de la modification du nom', async () => {
    const component = TestBed.runInInjectionContext(() => new SddrDetailComponent());
    component.ngOnInit();
    component.name.setValue('Nouveau');
    await component.save();
    expect(sddrService.updateSddr).toHaveBeenCalledWith(jasmine.objectContaining({name: 'Nouveau', contact: sddr.contact, address: sddr.address}));
  });

  it('préserve les champs non affichés du super-administrateur', async () => {
    const admin = new SddrUserModel(12, 'user', 'A', 'B', 'C', {mainMobilePhone: '123', email: 'a@b.c'} as any);
    admin.placeOfBirth = 'Dakar';
    admin.address = {city: 'Dakar'} as any;
    userService.retrieveSddrAdminUser.and.resolveTo(admin);
    userService.updateSddrSuperAdminUser.and.resolveTo(admin);
    const component = TestBed.runInInjectionContext(() => new SddrAdminComponent());
    component.ngOnInit();
    await new Promise(resolve => setTimeout(resolve));
    await component.save();
    expect(userService.updateSddrSuperAdminUser).toHaveBeenCalledWith(jasmine.objectContaining({placeOfBirth: 'Dakar', address: admin.address, contact: jasmine.objectContaining({email: 'a@b.c'})}));
  });

  it('interdit la création si le chargement du super-administrateur échoue', async () => {
    userService.retrieveSddrAdminUser.and.rejectWith(new Error('réseau'));
    const component = TestBed.runInInjectionContext(() => new SddrAdminComponent());
    component.ngOnInit();
    await new Promise(resolve => setTimeout(resolve));
    await component.save();
    expect(component.adminLoadFailed).toBeTrue();
    expect(errorHandler.handle).toHaveBeenCalled();
    expect(userService.createSddrSuperAdminUser).not.toHaveBeenCalled();
  });

  it('recharge la première page au changement de tri', () => {
    const component = TestBed.runInInjectionContext(() => new SddrComponent());
    component.paginator = {pageIndex: 3} as any;
    component.dataSource = {load: jasmine.createSpy()} as any;
    component.queryParams.pageIndex = 3;
    component.sortChangeEvent({active: 'NAME', direction: 'desc'});
    expect(component.paginator.pageIndex).toBe(0);
    expect(component.dataSource.load).toHaveBeenCalledWith([jasmine.objectContaining({pageIndex: 0, order: 'desc'})]);
  });
});