import {Component, effect, inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroupDirective, ReactiveFormsModule, Validators} from '@angular/forms';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {USER_STORAGE_KEY} from '../../models/account/login.model';
import {SessionModel} from '../../models/account/session.model';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {MatCardActions, MatCardContent} from '@angular/material/card';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {MatButton} from '@angular/material/button';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {MatInput, MatInputModule} from '@angular/material/input';
import {SupplierCompanyModel} from '../../models/supplier-company/supplier-company.model';
import {UserModel} from '../../models/user/user.model';
import {SupplierCompanyService} from '../../shared/services/supplier-company/supplier-company.service';
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';
import {MatIconModule} from '@angular/material/icon';
import {TranslateModule} from '@ngx-translate/core';
import {Contact} from '../../models/contact.model';
import {MatStepper} from '@angular/material/stepper';
import {triggerValidation} from '../../shared/utils/formUtils';
import {CompanyUserModel} from '../../models/company/supplier/company-user.model';
import {CompanyModel} from '../../models/company/company.model';

@Component({
  selector: 'app-supplier-company-admin',
  imports: [
    CustomDateFnsModule,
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
    TranslateModule,
    NgxMaskDirective,
    FormControlErrorsComponent,
    FormGlobalErrorsComponent
  ],
  templateUrl: './supplier-company-admin.component.html',
  standalone: true,
  styleUrl: './supplier-company-admin.component.scss',
  providers: [provideNgxMask()]
})
export class SupplierCompanyAdminComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private formGroupDirective = inject(FormGroupDirective);
  private errorHandler = inject(ErrorHandlerService);
  private supplierCompanyService = inject(SupplierCompanyService);
  private loadingService = inject(LoadingService);
  private stepper = inject(MatStepper);
  form = this.createForm();
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  private supplierCompanyData!: SupplierCompanyModel;
  private companyData!: CompanyModel;
  errors: IFormGlobalError[] = [];


  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private _prefix: string = "app.form.errors.";
  private path = '/suppliers-companies';
  private routeDataName = "supplierCompany"
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();

  constructor() {
    effect(() => {
      this.companyData = this.supplierCompanyService.companySignal();
    });
  }
  ngOnInit(): void {
    this.getUserSessionData();
    this.formGroupDirective.form.addControl('companyAdminForm', this.form);
    this.supplierCompanyData = this.route.snapshot.data[this.routeDataName];

    if (this.supplierCompanyData.companyAdmin) {
      this.createdBy = this.supplierCompanyData.companyAdmin.createdBy;
      this.populateForm(this.supplierCompanyData.companyAdmin);
    }
  }
  get adminId() {
    return this.form.controls.adminId;
  }
  get adminFirstName() {
    return this.form.controls.adminFirstName;
  }
  get adminLastName() {
    return this.form.controls.adminLastName;
  }
  get adminPhone() {
    return this.form.controls.adminPhone;
  }
  get adminCni() {
    return this.form.controls.adminCni;
  }

  async onCancel() {
    await this.router.navigate([this.path]);
  }

  onPrevious() {
    this.stepper.previous();
  }

  async save() {
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const companyAdminUser = this.convertFormToModel();
        if (companyAdminUser.userId != null) {
          await this.supplierCompanyService.updateSupplierCompanyAdmin(companyAdminUser);
          this.loadingService.decrementLoadingCount();
        } else {
          await this.supplierCompanyService.createSupplierCompanyAdmin(companyAdminUser);
          this.loadingService.decrementLoadingCount();
        }
        await this.router.navigate([this.path]);
      } catch (error: any) {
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

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
    }
  }
  private buildAdminContact() {
    const contact: Contact = new Contact();
    contact.mainMobilePhone = this.adminPhone.value;
    return contact;
  }

  private setValidators() {
    this.adminFirstName.setValidators(Validators.required);
    this.adminLastName.setValidators(Validators.required);
    this.adminCni.setValidators(Validators.required);
    this.adminPhone.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private createForm() {
    return this.formBuilder.group({
      adminId: this.formBuilder.control<string | null>(null),
      adminFirstName: this.formBuilder.control<string | null>(null),
      adminLastName: this.formBuilder.control<string | null>(null),
      adminPhone: this.formBuilder.control<string | null>(null),
      adminCni: this.formBuilder.control<string | null>(null),
    });
  }

  onInputUppercase() {
    const value = this.adminCni.value;
    if (value) {
      this.adminCni.setValue(value.toUpperCase(), {emitEvent: false});
    }
  }

  private populateForm(data: UserModel) {
      this.adminId.setValue(data.userId);
      this.adminFirstName.setValue(data.firstName);
      this.adminLastName.setValue(data.lastName);
      if (data.contact) {
        this.adminPhone.setValue(data.contact.mainMobilePhone);
      }
      this.adminCni.setValue(data.cni);
  }
  private convertFormToModel() {
    return new CompanyUserModel(
        this.adminId.value,
        this.adminFirstName.value,
        this.adminLastName.value,
        this.adminCni.value,
        this.buildAdminContact(),
        this.companyData.companyId,
        this.createdBy,
        this.updatedBy,
    );
  }
}
