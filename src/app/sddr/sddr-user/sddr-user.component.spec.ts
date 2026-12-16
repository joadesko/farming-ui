import {TestBed} from '@angular/core/testing';
import {ActivatedRoute} from '@angular/router';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';
import {of} from 'rxjs';
import {SddrUserComponent} from './sddr-user.component';
import {SddrUserDetailComponent} from './sddr-user-detail.component';
import {SddrUserService} from '../../shared/services/sddr/sddr-user.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {SddrUserModel} from '../../models/sddr/sddr-user.model';
import {UserProfileEnum} from '../../models/enums/user-profile.enum';

describe('SddrUserComponent', () => {
  let component: SddrUserComponent;
  let service: jasmine.SpyObj<SddrUserService>;
  let dialog: jasmine.SpyObj<MatDialog>;
  beforeEach(() => {
    service = jasmine.createSpyObj('SddrUserService', ['searchUsers']);
    service.searchUsers.and.returnValue(of({totalElements: 0, results: []}));
    dialog = jasmine.createSpyObj('MatDialog', ['open']);
    dialog.open.and.returnValue({afterClosed: () => of(false)} as any);
    TestBed.configureTestingModule({providers: [
      {provide: ActivatedRoute, useValue: {parent: {snapshot: {data: {sddrData: {id: 12}}}}}},
      {provide: SddrUserService, useValue: service}, {provide: MatDialog, useValue: dialog},
      {provide: ErrorHandlerService, useValue: {handle: jasmine.createSpy('handle')}}
    ]});
    component = TestBed.runInInjectionContext(() => new SddrUserComponent());
    component.ngOnInit();
  });
  it('filters, sorts and pages the server list', () => {
    component.profileCode = 'SDDR_ADMIN'; component.filterChanged();
    expect(service.searchUsers).toHaveBeenCalledWith(12, component.queryParams, 'SDDR_ADMIN');
    component.pageChanged({pageIndex: 2, pageSize: 5, length: 20});
    expect(component.queryParams.pageIndex).toBe(2);
    component.sortChanged({active: 'FIRST_NAME', direction: 'desc'});
    expect(component.queryParams).toEqual(jasmine.objectContaining({pageIndex: 0, pageSize: 5, sortColumn: 'FIRST_NAME', order: 'desc'}));
  });
  it('only opens existing administrators', () => {
    const user = new SddrUserModel(12, 'id');
    user.profileCode = UserProfileEnum.SDDR_USER; component.openUser(user);
    expect(dialog.open).not.toHaveBeenCalled();
    user.profileCode = UserProfileEnum.SDDR_ADMIN; component.openUser(user);
    expect(dialog.open).toHaveBeenCalled();
  });
});

describe('SddrUserDetailComponent', () => {
  let component: SddrUserDetailComponent;
  let service: jasmine.SpyObj<SddrUserService>;
  beforeEach(() => {
    service = jasmine.createSpyObj('SddrUserService', ['getUser', 'updateUser', 'createUser']);
    TestBed.configureTestingModule({providers: [
      {provide: MAT_DIALOG_DATA, useValue: {sddrId: 12, userId: 'id'}},
      {provide: MatDialogRef, useValue: {close: jasmine.createSpy('close')}},
      {provide: SddrUserService, useValue: service},
      {provide: ErrorHandlerService, useValue: {handle: jasmine.createSpy('handle')}}
    ]});
    component = TestBed.runInInjectionContext(() => new SddrUserDetailComponent());
  });
  it('preserves hidden data and user id on update', async () => {
    const user = new SddrUserModel(12, 'id', 'A', 'B');
    user.profileCode = UserProfileEnum.SDDR_ADMIN; user.placeOfBirth = 'Dakar';
    service.getUser.and.resolveTo(user); service.updateUser.and.resolveTo(user);
    await component.ngOnInit(); component.form.patchValue({cni: 'C', mainMobilePhone: '1'}); await component.save();
    expect(service.updateUser).toHaveBeenCalledWith(jasmine.objectContaining({userId: 'id', placeOfBirth: 'Dakar'}));
  });
  it('blocks saving if the individual fetch fails', async () => {
    service.getUser.and.rejectWith('error'); await component.ngOnInit();
    component.form.setValue({firstName: 'A', lastName: 'B', cni: 'C', mainMobilePhone: '1'});
    await component.save(); expect(service.updateUser).not.toHaveBeenCalled(); expect(service.createUser).not.toHaveBeenCalled();
  });
});