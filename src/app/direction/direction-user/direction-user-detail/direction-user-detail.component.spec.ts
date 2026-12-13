import {TestBed} from '@angular/core/testing';
import {FormBuilder} from '@angular/forms';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {DirectionUserDetailComponent} from './direction-user-detail.component';
import {DirectionUserService} from '../../../shared/services/direction/direction-user.service';
import {ErrorHandlerService} from '../../../shared/services/errorHandler/errorHandler.service';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {DirectionUserModel} from '../../../models/direction/direction-user.model';

describe('DirectionUserDetailComponent', () => {
  let component: DirectionUserDetailComponent;
  let service: jasmine.SpyObj<DirectionUserService>;

  beforeEach(() => {
    service = jasmine.createSpyObj('DirectionUserService', ['getDirectionUser', 'updateDirectionUser']);
    const data = new DirectionUserModel('user-1');
    data.directionId = 12;
    TestBed.configureTestingModule({providers: [
      FormBuilder, LoadingService,
      {provide: MAT_DIALOG_DATA, useValue: data},
      {provide: MatDialogRef, useValue: {close: () => {}}},
      {provide: DirectionUserService, useValue: service},
      {provide: ErrorHandlerService, useValue: {handle: () => {}}},
    ]});
    component = TestBed.runInInjectionContext(() => new DirectionUserDetailComponent());
  });

  it('selects and deselects all permissions, including after manual changes', () => {
    component.toggleAll();
    expect(component.selectedRoles.value).toEqual(component.roles);
    expect(component.handlePermissionMessage).toContain('deselectedAll');
    component.selectedRoles.setValue([component.roles[0]]);
    expect(component.handlePermissionMessage).toContain('selectedAll');
    component.toggleAll();
    expect(component.selectedRoles.value).toEqual(component.roles);
    component.toggleAll();
    expect(component.selectedRoles.value).toEqual([]);
  });

  it('blocks updates when the backend omits existing roles', async () => {
    service.getDirectionUser.and.resolveTo(new DirectionUserModel('user-1'));
    component.ngOnInit();
    await Promise.resolve();
    expect(service.getDirectionUser).toHaveBeenCalledWith(12, 'user-1');
    expect(component.rolesUnavailable).toBeTrue();
    await component.save();
    expect(service.updateDirectionUser).not.toHaveBeenCalled();
  });
});