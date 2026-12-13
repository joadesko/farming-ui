import {Component, inject, OnInit} from '@angular/core';
import {Observable} from 'rxjs';
import {TranslateModule} from '@ngx-translate/core';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {MatIconModule} from '@angular/material/icon';
import {MatButton} from '@angular/material/button';

import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogConfig,
  MatDialogContent,
  MatDialogRef
} from '@angular/material/dialog';
import {CustomDateFnsModule} from '../../../shared/material/custom-date-fns.module';
import {LoadingContainerComponent} from '../../../shared/loading-container/loading-container/loading-container.component';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../../shared/form-global-errors/form-global-errors.component';
import {FormControlErrorsComponent} from '../../../shared/form-control-errors/form-control-errors.component';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../../shared/services/errorHandler/errorHandler.service';
import {LoadingStatusEnum} from '../../../shared/enum/loadingStatus.enum';
import {triggerValidation} from '../../../shared/utils/formUtils';
import {Contact} from '../../../models/contact.model';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {DirectionUserModel} from '../../../models/direction/direction-user.model';
import {FeatureEnum} from '../../../models/enums/feature.enum';
import {MatListOption, MatSelectionList} from '@angular/material/list';
import {UserProfileEnum} from '../../../models/enums/user-profile.enum';
import {DirectionUserService} from '../../../shared/services/direction/direction-user.service';

@Component({
  selector: 'app-direction-detail',
  imports: [
    CustomDateFnsModule,
    MatCard,
    MatCardTitle,
    MatCardHeader,
    ReactiveFormsModule,
    MatCardContent,
    MatFormField,
    MatInput,
    MatLabel,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatCardActions,
    MatButton,
    LoadingContainerComponent,
    FormGlobalErrorsComponent,
    TranslateModule,
    NgxMaskDirective,
    FormControlErrorsComponent,
    MatDialogContent,
    MatDialogActions,
    MatSelectionList,
    MatListOption
  ],
  templateUrl: './direction-user-detail.component.html',
  standalone: true,
  styleUrl: './direction-user-detail.component.scss',
  providers: [provideNgxMask()]

})
export class DirectionUserDetailComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandlerService);
  private directionUserService = inject(DirectionUserService);
  private loadingService = inject(LoadingService);
  form = this.createForm();
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  errors: IFormGlobalError[] = [];
  private  _prefix: string = "app.form.errors.";
  private  _rolePrefix: string = "app.direction-user.form.label.role.";
  private loadedUser: DirectionUserModel | null = null;
  rolesUnavailable = false;
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  roles: FeatureEnum [] = [
    FeatureEnum.CREATE_AGENT,
    FeatureEnum.CREATE_SUPPLIER_COMPANY,
    FeatureEnum.CREATE_CAMPAIGN,
    FeatureEnum.PUBLISH_CAMPAIGN,
    FeatureEnum.ALLOCATE_FERTILIZER,
    FeatureEnum.APPROVE_FERTILIZER_REQUEST,
    FeatureEnum.VIEW_STATISTICS
  ]

  data = inject<DirectionUserModel>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<DirectionUserDetailComponent>>(MatDialogRef);

  ngOnInit(): void {
    this.getUserSessionData();
    if (this.data.userId) {
      this.rolesUnavailable = true;
      this.directionUserService.getDirectionUser(this.data.directionId, this.data.userId).then(
        (directionUser: DirectionUserModel) => {
          this.loadedUser = directionUser;
          this.rolesUnavailable = !Array.isArray(directionUser.roles);
          this.populateForm(directionUser);
        }
      ).catch(error => this.errorHandler.handle(error));
    }
  }

  get userId(){
    return this.form.controls.userId;
  }
  get firstName(){
    return this.form.controls.firstName;
  }

  get lastName(){
    return this.form.controls.lastName;
  }

  get cni(){
    return this.form.controls.cni;
  }
  get mainMobilePhone() {
    return this.form.controls.mainMobilePhone;
  }
  get selectedRoles() {
    return this.form.controls.selectedRoles;
  }

   onCancel() {
    this.dialogRef.close();
  }

  async save(){
    if (this.rolesUnavailable) {
      return;
    }
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const directionUser = this.convertFormToModel();
        directionUser.directionId = this.data.directionId;
        if (directionUser.userId != null) {
          await this.directionUserService.updateDirectionUser(directionUser);
          this.loadingService.decrementLoadingCount();
        } else {
          await this.directionUserService.createDirectionUser(directionUser);
          this.loadingService.decrementLoadingCount();
        }
        this.dialogRef.close(true);
      } catch (error : any)  {
        if (error.error?.errorCode) {
          this.loadingService.decrementLoadingCount();
          this.errors.push(new IFormGlobalError(this._prefix + error.error.errorCode));
        } else {
          this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
          this.errorHandler.handle(error);
        }
      }
    } else {
      this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
    }
  }
  onInputUppercase() {
    const value = this.cni.value;
    if (value) {
      this.cni.setValue(value.toUpperCase(), { emitEvent: false });
    }
  }

  toggleAll() {
    if (this.selectedRoles.value?.length !== this.roles.length) {
      this.selectedRoles.setValue([...this.roles]);
    } else {
      this.selectedRoles.setValue([]);
    }
  }

  get handlePermissionMessage() {
    return this.selectedRoles.value?.length === this.roles.length
      ? "app.direction-user.form.label.deselectedAll"
      : "app.direction-user.form.label.selectedAll";
  }

  getRoleName(option: FeatureEnum) {
    return `${this._rolePrefix}${option}`;
  }

  private createForm() {
    return this.formBuilder.group({
      userId: this.formBuilder.control<string | null>(null),
      firstName: this.formBuilder.control<string | null>(null),
      lastName: this.formBuilder.control<string | null>(null),
      cni: this.formBuilder.control<string | null>(null),
      mainMobilePhone: this.formBuilder.control<string | null>(null),
      selectedRoles: this.formBuilder.control<FeatureEnum[] | null>(null),

    });
  }

  private setValidators() {
    this.firstName.setValidators(Validators.required);
    this.lastName.setValidators(Validators.required);
    this.cni.setValidators(Validators.required);
    this.mainMobilePhone.setValidators(Validators.required);
    this.selectedRoles.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private convertFormToModel() {
    const user = new DirectionUserModel(
      this.userId.value,
      this.firstName.value,
      this.lastName.value,
      this.cni.value,
      this.buildContactData(),
      this.getProfileCode(),
      this.selectedRoles.value,
      this.createdBy,
      this.updatedBy,
    );
    user.address = this.loadedUser?.address ?? null;
    user.dateOfBirth = this.loadedUser?.dateOfBirth ?? null;
    user.placeOfBirth = this.loadedUser?.placeOfBirth ?? null;
    return user;
  }
  private buildContactData() {
    const contact: Contact = Object.assign(new Contact(), this.loadedUser?.contact);
    contact.mainMobilePhone =  this.mainMobilePhone.value;
    return contact;
  }
  private getProfileCode() {
    if (this.roles.length === this.selectedRoles.value?.length) {
      return UserProfileEnum.DIRECTION_ADMIN;
    }
    return UserProfileEnum.DIRECTION_USER;
  }

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if(json){
      const sessionModel =  JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
    }
  }

  private populateForm(directionUserModel: DirectionUserModel){
    if (directionUserModel.userId){
      this.userId.setValue(directionUserModel.userId);
      this.firstName.setValue(directionUserModel.firstName);
      this.lastName.setValue(directionUserModel.lastName);
      this.cni.setValue(directionUserModel.cni);
      this.selectedRoles.setValue(directionUserModel.roles);
      if (directionUserModel.contact) {
        this.mainMobilePhone.setValue(directionUserModel.contact.mainMobilePhone);
      }
    }
  }

}


export function openDirectionUserDetailModal(dialog: MatDialog, data: DirectionUserModel | null) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.data = data;
  config.width = '700px';
  const dialogRef = dialog.open(DirectionUserDetailComponent, config);
  return dialogRef.afterClosed();
}

