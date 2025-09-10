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
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {triggerValidation} from '../../shared/utils/formUtils';
import {Contact} from '../../models/contact.model';
import {USER_STORAGE_KEY} from '../../models/account/login.model';
import {SessionModel} from '../../models/account/session.model';
import {InternalUserModel} from '../../models/internal-user/internal-user.model';
import {FeatureEnum} from '../../models/enums/feature.enum';
import {MatListOption, MatSelectionList} from '@angular/material/list';
import {InternalProfileEnum} from '../../models/enums/internal-profile.enum';
import {InternalUserService} from '../../shared/services/internal-user/internal-user.service';

@Component({
  selector: 'app-internal-user-detail',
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
  templateUrl: './internal-user-detail.component.html',
  standalone: true,
  styleUrl: './internal-user-detail.component.scss',
  providers: [LoadingService, provideNgxMask()]

})
export class InternalUserDetailComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandlerService);
  private internalUserService = inject(InternalUserService);
  private loadingService = inject(LoadingService);
  form = this.createForm();
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  errors: IFormGlobalError[] = [];
  private  _prefix: string = "app.form.errors.";
  private  _rolePrefix: string = "app.internal-user.form.label.role.";
  handlePermissionMessage = "app.internal-user.form.label.selectedAll";
  allSelected = false;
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

  data = inject<InternalUserModel>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<InternalUserDetailComponent>>(MatDialogRef);

  ngOnInit(): void {
    this.getUserSessionData();
    if (this.data.userId) {
      this.internalUserService.getInternalUser(this.data.userId).then(
        (internalUser: InternalUserModel) => {
          this.populateForm(internalUser);
        }
      )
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

  async onCancel() {
    this.dialogRef.close();
  }

  async save(){
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const internalUser = this.convertFormToModel();
        if (internalUser.userId != null) {
          await this.internalUserService.updateInternalUser(internalUser);
          this.loadingService.decrementLoadingCount();
        } else {
          await this.internalUserService.createInternalUser(internalUser);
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
    if (this.allSelected) {
      this.selectedRoles.setValue([...this.roles]);
      this.handlePermissionMessage = "app.internal-user.form.label.deselectedAll";
    } else {
      this.selectedRoles.setValue(null);
      this.handlePermissionMessage = "app.internal-user.form.label.selectedAll";
    }
    this.allSelected = !this.allSelected;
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
    this.mainMobilePhone.setValidators(Validators.required);
    this.selectedRoles.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private convertFormToModel() {
    return new InternalUserModel(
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
  }
  private buildContactData() {
    const contact: Contact = new Contact();
    contact.mainMobilePhone =  this.mainMobilePhone.value;
    return contact;
  }
  private getProfileCode() {
    if (this.roles.length === this.selectedRoles.value?.length) {
      return InternalProfileEnum.INTERNAL_ADMIN;
    }
    return InternalProfileEnum.INTERNAL;
  }

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if(json){
      const sessionModel =  JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
    }
  }

  private populateForm(internalUserModel: InternalUserModel){
    if (internalUserModel.userId){
      this.userId.setValue(internalUserModel.userId);
      this.firstName.setValue(internalUserModel.firstName);
      this.lastName.setValue(internalUserModel.lastName);
      this.cni.setValue(internalUserModel.cni);
      this.selectedRoles.setValue(internalUserModel.roles);
      if (internalUserModel.contact) {
        this.mainMobilePhone.setValue(internalUserModel.contact.mainMobilePhone);
      }
    }
  }

}


export function openInternalUserDetailModal(dialog: MatDialog, data: InternalUserModel | null) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.data = data;
  config.width = '700px';
  const dialogRef = dialog.open(InternalUserDetailComponent, config);
  return dialogRef.afterClosed();
}

