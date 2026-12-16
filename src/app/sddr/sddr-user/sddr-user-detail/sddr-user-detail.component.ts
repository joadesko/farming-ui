import {Component, inject, OnInit} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {TranslateModule} from '@ngx-translate/core';
import {FormControlErrorsComponent} from '../../../shared/form-control-errors/form-control-errors.component';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../../shared/form-global-errors/form-global-errors.component';
import {
  LoadingContainerComponent
} from '../../../shared/loading-container/loading-container/loading-container.component';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatListOption, MatSelectionList} from '@angular/material/list';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../../../shared/enum/loadingStatus.enum';
import {FeatureEnum} from '../../../models/enums/feature.enum';
import {triggerValidation} from '../../../shared/utils/formUtils';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {ErrorHandlerService} from '../../../shared/services/errorHandler/errorHandler.service';
import {SddrUserModel} from '../../../models/sddr/sddr-user.model';
import {SddrUserService} from '../../../shared/services/sddr/sddr-user.service';
import {UserProfileEnum} from '../../../models/enums/user-profile.enum';
import {Contact} from '../../../models/contact.model';

@Component({
  selector: 'app-sddr-user-detail',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, TranslateModule, FormControlErrorsComponent, FormGlobalErrorsComponent, LoadingContainerComponent, MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle, MatListOption, MatSelectionList, NgxMaskDirective],
  templateUrl: './sddr-user-detail.component.html',
  styleUrl: './sddr-user-detail.component.scss',
  providers: [provideNgxMask()]
})
export class SddrUserDetailComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandlerService);
  private sddrUserService = inject(SddrUserService);
  private loadingService = inject(LoadingService);
  form = this.createForm();
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  errors: IFormGlobalError[] = [];
  private  _prefix: string = "app.form.errors.";
  private  _rolePrefix: string = "app.sddr-user.form.label.role.";
  private loadedUser: SddrUserModel | null = null;
  rolesUnavailable = false;
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  roles: FeatureEnum [] = [
    FeatureEnum.CREATE_AGENT,
    FeatureEnum.ALLOCATE_FERTILIZER,
    FeatureEnum.VALIDATE_FERTILIZER_REQUEST,
    FeatureEnum.VIEW_STATISTICS
  ]

  data = inject<SddrUserModel>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<SddrUserDetailComponent>>(MatDialogRef);

  ngOnInit(): void {
    this.getUserSessionData();
    if (this.data.userId) {
      this.rolesUnavailable = true;
      this.sddrUserService.getUser(this.data.sddrId, this.data.userId).then(
        (sddrUser: SddrUserModel) => {
          this.loadedUser = sddrUser;
          this.rolesUnavailable = !Array.isArray(sddrUser.roles);
          this.populateForm(sddrUser);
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
        const ssdrUser = this.convertFormToModel();
        ssdrUser.sddrId = this.data.sddrId;
        if (ssdrUser.userId != null) {
          await this.sddrUserService.updateUser(ssdrUser);
          this.loadingService.decrementLoadingCount();
        } else {
          await this.sddrUserService.createUser(ssdrUser);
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
    const user = new SddrUserModel(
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
      return UserProfileEnum.SDDR_ADMIN;
    }
    return UserProfileEnum.SDDR_USER;
  }

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if(json){
      const sessionModel =  JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
    }
  }

  private populateForm(ssdrUserModel: SddrUserModel){
    if (ssdrUserModel.userId){
      this.userId.setValue(ssdrUserModel.userId);
      this.firstName.setValue(ssdrUserModel.firstName);
      this.lastName.setValue(ssdrUserModel.lastName);
      this.cni.setValue(ssdrUserModel.cni);
      this.selectedRoles.setValue(ssdrUserModel.roles);
      if (ssdrUserModel.contact) {
        this.mainMobilePhone.setValue(ssdrUserModel.contact.mainMobilePhone);
      }
    }
  }

}


export function openSddrUserDetailModal(dialog: MatDialog, data: SddrUserModel | null) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.data = data;
  config.width = '700px';
  const dialogRef = dialog.open(SddrUserDetailComponent, config);
  return dialogRef.afterClosed();
}

