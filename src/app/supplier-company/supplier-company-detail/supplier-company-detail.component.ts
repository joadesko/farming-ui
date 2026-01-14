import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormGroupDirective, ReactiveFormsModule, Validators} from '@angular/forms';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {CountryService} from '../../shared/services/country/country.service';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Observable, Subscription, tap} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {triggerValidation} from '../../shared/utils/formUtils';
import {Contact} from '../../models/contact.model';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {MatCardActions, MatCardContent} from '@angular/material/card';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {TranslateModule} from '@ngx-translate/core';
import {MatButton} from '@angular/material/button';
import {MatOption, MatSelect} from '@angular/material/select';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';
import {MatInput, MatInputModule} from '@angular/material/input';
import {MatIconModule} from '@angular/material/icon';
import {RegionModel} from '../../models/country/region.model';
import {DepartmentModel} from '../../models/country/department.model';
import {MunicipalityModel} from '../../models/country/municipality.model';
import {CompanyModel} from '../../models/company/company.model';
import {SupplierCompanyService} from '../../shared/services/supplier-company/supplier-company.service';
import {Address} from '../../models/address.model';
import {MatStepper} from '@angular/material/stepper';

@Component({
  selector: 'app-supplier-company-detail',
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
    FormGlobalErrorsComponent,
    MatSelect,
    MatOption,
    MatOption,
    MatSelect,
    MatSelect
  ],
  templateUrl: './supplier-company-detail.component.html',
  standalone: true,
  styleUrl: './supplier-company-detail.component.scss',
  providers: [provideNgxMask()]
})
export class SupplierCompanyDetailComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private formGroupDirective = inject(FormGroupDirective);
  private errorHandler = inject(ErrorHandlerService);
  private supplierCompanyService = inject(SupplierCompanyService);
  private countryService = inject(CountryService);
  private loadingService = inject(LoadingService);
  private stepper = inject(MatStepper);
  private notificationService = inject(NotificationService);
  form = this.createForm();
  errors: IFormGlobalError[] = [];
  regions: RegionModel[] = [];
  departments: DepartmentModel[] = [];
  municipalities: MunicipalityModel[] = [];
  private subscription: Subscription[] = [];

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private _prefix: string = "app.form.errors.";
  private _form_success: string = "app.form.success";
  private path = '/suppliers-companies';
  private routeDataName = "supplierCompany"
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();


  ngOnInit(): void {
    this.formGroupDirective.form.addControl('companyForm', this.form);
    this.subscription.push(this.regionValueChange$.subscribe(), this.departmentValueChange$.subscribe(),
      this.municipalityValueChange$.subscribe());
    let supplierCompanyData = this.route.snapshot.data[this.routeDataName];
    this.loadCountryData().then(() => {
      if (supplierCompanyData.company) {
        this.supplierCompanyService.companySignal.set(supplierCompanyData.company);
        this.populateForm(supplierCompanyData.company);
      }
    });
  }

  ngOnDestroy(): void {
    this.subscription.forEach(subscription => subscription.unsubscribe());
  }

  get companyId() {
    return this.form.controls.companyId;
  }

  get companyName() {
    return this.form.controls.companyName;
  }

  get registrationNumber() {
    return this.form.controls.registrationNumber;
  }

  get companyEmail() {
    return this.form.controls.companyEmail;
  }

  get companyPhone() {
    return this.form.controls.companyPhone;
  }

  get region() {
    return this.form.controls.region;
  }

  get regionName() {
    return this.form.controls.regionName;
  }

  get department() {
    return this.form.controls.department;
  }
  get departmentName() {
    return this.form.controls.departmentName;
  }
  get municipality() {
    return this.form.controls.municipality;
  }
  get municipalityName() {
    return this.form.controls.municipalityName;
  }

  get otherAddress() {
    return this.form.controls.otherAddress;
  }

  regionValueChange$ = this.region.valueChanges.pipe(
    tap((newValue) => {
      if (newValue) {
        const selectedRegion = this.regions.find((reg) => reg.regionId === newValue);
        if (selectedRegion) {
          this.regionName.setValue(selectedRegion.name);
          this.departments = selectedRegion.departments ?? [];
        }
      }
    })
  );

  departmentValueChange$ = this.department.valueChanges.pipe(
    tap((newValue) => {
      if (newValue) {
        const selectedDepartment = this.departments.find((department) => department.departmentId === +newValue);
        if (selectedDepartment) {
          this.departmentName.setValue(selectedDepartment.name);
          this.municipalities = selectedDepartment.municipalities ?? [];
        }
      }
    })
  );
  municipalityValueChange$ = this.municipality.valueChanges.pipe(
    tap((newValue) => {
      if (newValue) {
        const selectedMunicipality = this.municipalities.find((mun) => mun.municipalityId === +newValue);
        if (selectedMunicipality) {
          this.municipalityName.setValue(selectedMunicipality.name);
        }
      }
    })
  );


  async onCancel() {
    await this.router.navigate([this.path]);
  }

  async save() {
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const companyModel = this.convertFormToModel();
        if (companyModel.companyId) {
          await this.supplierCompanyService.updateSupplierCompany(companyModel);
          this.loadingService.decrementLoadingCount();
        } else {
          this.supplierCompanyService.createSupplierCompany(companyModel).then(value => {
            this.supplierCompanyService.companySignal.set(value);
          });
          this.loadingService.decrementLoadingCount();
        }
        this.stepper.next();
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

  private createForm() {
    return this.formBuilder.group({
      companyId: this.formBuilder.control<number | null>(null),
      companyName: this.formBuilder.control<string | null>(null),
      registrationNumber: this.formBuilder.control<string | null>(null),
      companyEmail: this.formBuilder.control<string | null>(null),
      companyPhone: this.formBuilder.control<string | null>(null),
      region: this.formBuilder.control<number | null>(null),
      regionName: this.formBuilder.control<string | null>(null),
      department: this.formBuilder.control<number | null>(null),
      departmentName: this.formBuilder.control<string | null>(null),
      municipality: this.formBuilder.control<number | null>(null),
      municipalityName: this.formBuilder.control<string | null>(null),
      otherAddress: this.formBuilder.control<string | null>(null),
    });
  }

  private setValidators() {
    this.companyName.setValidators(Validators.required);
    this.companyEmail.setValidators([Validators.required, Validators.email]);
    this.companyPhone.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private convertFormToModel() {
    return new CompanyModel(
        this.companyId.value,
        this.companyName.value,
        this.registrationNumber.value,
        this.buildCompanyContact(),
        this.buildCompanyAddress()
    )
  }

  private buildCompanyContact() {
    const contact: Contact = new Contact();
    contact.mainMobilePhone = this.companyPhone.value;
    contact.email = this.companyEmail.value;
    return contact;
  }

  private buildCompanyAddress() {
    return new Address(
      this.region.value,
      this.regionName.value,
      this.department.value,
      this.departmentName.value,
      this.municipality.value,
      this.municipalityName.value,
      this.otherAddress.value,
    )
  }

  private populateForm(data: CompanyModel) {
      this.companyId.setValue(data.companyId);
      this.companyName.setValue(data.companyName);
      this.registrationNumber.setValue(data.registrationNumber);
      if (data.contact) {
        this.companyEmail.setValue(data.contact.email);
        this.companyPhone.setValue(data.contact.mainMobilePhone);
      }
      if (data.address) {
        this.region.setValue(data.address.regionCode);
        this.regionName.setValue(data.address.region);
        this.department.setValue(data.address.departmentCode);
        this.departmentName.setValue(data.address.department);
        this.municipality.setValue(data.address.municipalityCode);
        this.municipalityName.setValue(data.address.municipality);
        this.otherAddress.setValue(data.address.otherAddress);
      }
  }
  private async loadCountryData() {
    this.loadingService.initLoadingCount();
    try {
      const regionsData = await this.countryService.getRegionsData();
      this.regions = regionsData ?? [];
      this.loadingService.decrementLoadingCount();
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
    }
  }
}
