import {Component, inject, OnInit} from '@angular/core';
import {Observable, Subscription} from 'rxjs';
import {TranslateModule} from '@ngx-translate/core';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {MatAutocompleteTrigger, MatOption} from '@angular/material/autocomplete';
import {CustomDateFnsModule} from '../../../shared/material/custom-date-fns.module';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {MatSelect} from '@angular/material/select';
import {AgentModel} from '../../../models/agent/agent.model';
import {MatIconModule} from '@angular/material/icon';
import {ContactComponent} from '../../../contact/contact.component';
import {AddressComponent} from '../../../address/address.component';
import {MatButton} from '@angular/material/button';
import {
  LoadingContainerComponent
} from '../../../shared/loading-container/loading-container/loading-container.component';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../../shared/form-global-errors/form-global-errors.component';
import {FormControlErrorsComponent} from '../../../shared/form-control-errors/form-control-errors.component';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../../shared/services/errorHandler/errorHandler.service';
import {SupplierService} from '../../../shared/services/company/supplier/supplier.service';
import {LoadingStatusEnum} from '../../../shared/enum/loadingStatus.enum';
import {triggerValidation} from '../../../shared/utils/formUtils';
import {Contact} from '../../../models/contact.model';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {CompanyUserModel} from '../../../models/company/supplier/company-user.model';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogConfig,
  MatDialogContent,
  MatDialogRef
} from '@angular/material/dialog';
import {MatRadioButton, MatRadioGroup} from '@angular/material/radio';

@Component({
  selector: 'app-supplier-detail',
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
    ContactComponent,
    AddressComponent,
    MatCardActions,
    MatButton,
    LoadingContainerComponent,
    FormGlobalErrorsComponent,
    TranslateModule,
    NgxMaskDirective,
    MatAutocompleteTrigger,
    MatOption,
    FormControlErrorsComponent,
    MatSelect,
    MatDialogContent,
    MatDialogActions,
    MatRadioGroup,
    MatRadioButton
  ],
  templateUrl: './supplier-detail.component.html',
  standalone: true,
  styleUrl: './supplier-detail.component.scss',
  providers: [LoadingService, provideNgxMask()]

})
export class SupplierDetailComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandlerService);
  private supplierService = inject(SupplierService);
  private loadingService = inject(LoadingService);
  form = this.createForm();
  private subscription: Subscription[] = [];
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  private agentData!: AgentModel;
  errors: IFormGlobalError[] = [];
  private  _prefix: string = "app.form.errors.";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();

  data = inject<CompanyUserModel>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<SupplierDetailComponent>>(MatDialogRef);

  ngOnInit(): void {
    this.getUserSessionData();
    this.populateForm(this.data);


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
  get profile() {
    return this.form.controls.profile;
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
        const companyUser = this.convertFormToModel();
        if (companyUser.userId != null) {
          await this.supplierService.updateCompanySupplier(companyUser);
          this.loadingService.decrementLoadingCount();
        } else {
          await this.supplierService.createCompanySupplier(companyUser);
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

  private createForm() {
    return this.formBuilder.group({
      userId: this.formBuilder.control<string | null>(null),
      firstName: this.formBuilder.control<string | null>(null),
      lastName: this.formBuilder.control<string | null>(null),
      cni: this.formBuilder.control<string | null>(null),
      mainMobilePhone: this.formBuilder.control<string | null>(null),
      profile: this.formBuilder.control<string | null>(null),

    });
  }

  private setValidators() {
    this.firstName.setValidators(Validators.required);
    this.lastName.setValidators(Validators.required);
    this.cni.setValidators(Validators.required);
    this.mainMobilePhone.setValidators(Validators.required);
    this.profile.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private convertFormToModel() {
    return new CompanyUserModel(
      this.userId.value,
      this.firstName.value,
      this.lastName.value,
      this.cni.value,
      this.buildContactData(),
      this.data.companyId,
      this.profile.value,
      this.createdBy,
      this.updatedBy,

    );
  }
  private buildContactData() {
    const contact: Contact = new Contact();
    contact.mainMobilePhone =  this.mainMobilePhone.value;
    return contact;
  }
  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if(json){
      const sessionModel =  JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
    }
  }

  private populateForm(companyUserModel: CompanyUserModel){
    if (companyUserModel.userId){
      this.userId.setValue(companyUserModel.userId);
      this.firstName.setValue(companyUserModel.firstName);
      this.lastName.setValue(companyUserModel.lastName);
      this.profile.setValue(companyUserModel.profileCode);
      this.cni.setValue(companyUserModel.cni);
      if (companyUserModel.contact) {
        this.mainMobilePhone.setValue(companyUserModel.contact.mainMobilePhone);
      }
    }
  }

}


export function openSupplierDetailModal(dialog: MatDialog, data: CompanyUserModel | null) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.data = data;
  config.width = '700px';
  const dialogRef = dialog.open(SupplierDetailComponent, config);
  return dialogRef.afterClosed();
}

