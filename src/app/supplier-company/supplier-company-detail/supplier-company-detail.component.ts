import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {CountryService} from '../../shared/services/country/country.service';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {AddressComponent} from '../../address/address.component';
import {ActivatedRoute, Router} from '@angular/router';
import {Observable, Subscription, tap} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {triggerValidation} from '../../shared/utils/formUtils';
import {Contact} from '../../models/contact.model';
import {Address} from '../../models/address.model';
import {USER_STORAGE_KEY} from '../../models/account/login.model';
import {SessionModel} from '../../models/account/session.model';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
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
import {ContactComponent} from '../../contact/contact.component';
import {AsyncPipe} from '@angular/common';
import {MatAutocomplete, MatAutocompleteTrigger} from '@angular/material/autocomplete';
import {RegionModel} from '../../models/country/region.model';
import {DepartmentModel} from '../../models/country/department.model';
import {MunicipalityModel} from '../../models/country/municipality.model';
import {DistrictModelModel} from '../../models/country/district.model';
import {CountryEnum} from '../../models/country/country.enum';
import {SupplierCompanyModel} from '../../models/supplier-company/supplier-company.model';
import {CompanyModel} from '../../models/company/company.model';
import {UserModel} from '../../models/user/user.model';
import {SupplierCompanyService} from '../../shared/services/supplier-company/supplier-company.service';

@Component({
  selector: 'app-supplier-company-detail',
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
    AsyncPipe,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatOption,
    FormControlErrorsComponent,
    MatSelect
  ],
  templateUrl: './supplier-company-detail.component.html',
  standalone: true,
  styleUrl: './supplier-company-detail.component.scss',
  providers: [LoadingService, provideNgxMask()]
})
export class SupplierCompanyDetailComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandlerService);
  private supplierCompanyService = inject(SupplierCompanyService);
  private countryService = inject(CountryService);
  private loadingService = inject(LoadingService);
  private notificationService = inject(NotificationService);
  private subscription: Subscription[] = [];
  form = this.createForm();
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  private supplierCompanyData!: SupplierCompanyModel;
  errors: IFormGlobalError[] = [];
  regions: RegionModel[] = [];
  departments: DepartmentModel[] = [];
  municipalities: MunicipalityModel[] = [];
  districts: DistrictModelModel[] = [];

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private _prefix: string = "app.form.errors.";
  private _form_success: string = "app.form.success";
  private path = '/suppliers-companies';
  private routeDataName = "supplierCompany"
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();


  ngOnInit(): void {
    this.getUserSessionData();
    this.countryService.setContact(null);
    this.countryService.setAddress(null);
    this.subscription.push(this.regionValueChange$.subscribe(), this.departmentValueChange$.subscribe(),
      this.municipalityValueChange$.subscribe(), this.districtValueChange$.subscribe());
    this.loadCountryData().then(() => {
      this.supplierCompanyData = this.route.snapshot.data[this.routeDataName];
      if (this.supplierCompanyData && this.supplierCompanyData.companyAdmin) {
        this.createdBy = this.supplierCompanyData.companyAdmin.createdBy;
        this.populateForm(this.supplierCompanyData);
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
  get district() {
    return this.form.controls.district;
  }
  get districtName() {
    return this.form.controls.districtName;
  }
  get otherAddress() {
    return this.form.controls.otherAddress;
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

  regionValueChange$ = this.region.valueChanges.pipe(
    tap((newValue) => {
      if (newValue) {
        const selectedRegion = this.regions.find((reg) => reg.regionId === newValue);
        if(selectedRegion) {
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
        if(selectedDepartment) {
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
        if(selectedMunicipality) {
          this.municipalityName.setValue(selectedMunicipality.name);
          this.districts =  selectedMunicipality.districts ?? [];
        }
      }
    })
  );
  districtValueChange$ = this.district.valueChanges.pipe(
    tap((newValue) => {
      if (newValue) {
        const selectedDistrict = this.districts.find((dis) => dis.districtId === +newValue);
        if(selectedDistrict) {
          this.districtName.setValue(selectedDistrict.name);
        }
      }
    })
  );

  private async loadCountryData() {
    this.loadingService.initLoadingCount();
    try {
      const countryData = await this.countryService.getCountryData(CountryEnum.CODE);
      this.regions = countryData.regions ?? [];
      this.loadingService.decrementLoadingCount();
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
    }
  }
  async save() {
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const supplierCompany = this.convertFormToModel();
        const supplierCompanyId = supplierCompany.company?.companyId;
        if (supplierCompanyId) {
          await this.supplierCompanyService.updateSupplierCompany(supplierCompanyId, supplierCompany);
          this.loadingService.decrementLoadingCount();
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
        } else {
          await this.supplierCompanyService.createSupplierCompany(supplierCompany);
          this.loadingService.decrementLoadingCount();
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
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

  onInputUppercase() {
    const value = this.adminCni.value;
    if (value) {
      this.adminCni.setValue(value.toUpperCase(), {emitEvent: false});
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
      district: this.formBuilder.control<number | null>(null),
      districtName: this.formBuilder.control<string | null>(null),
      otherAddress: this.formBuilder.control<string | null>(null),
      adminId: this.formBuilder.control<string | null>(null),
      adminFirstName: this.formBuilder.control<string | null>(null),
      adminLastName: this.formBuilder.control<string | null>(null),
      adminPhone: this.formBuilder.control<string | null>(null),
      adminCni: this.formBuilder.control<string | null>(null),
    });
  }

  private setValidators() {
    this.companyName.setValidators(Validators.required);
    this.registrationNumber.setValidators(Validators.required);
    this.companyEmail.setValidators([Validators.required, Validators.email]);
    this.companyPhone.setValidators(Validators.required);
    this.adminFirstName.setValidators(Validators.required);
    this.adminLastName.setValidators(Validators.required);
    this.adminPhone.setValidators(Validators.required);
    this.adminCni.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private convertFormToModel() {
    return new SupplierCompanyModel(
      new CompanyModel(
        this.companyId.value,
        this.companyName.value,
        this.registrationNumber.value,
        this.buildCompanyContact(),
        this.buildCompanyAddress()
      ),
      new UserModel(
        this.adminId.value,
        this.adminFirstName.value,
        this.adminLastName.value,
        null,
        null,
        this.adminCni.value,
        this.buildAdminContact(),
        null,
        this.createdBy,
        this.updatedBy,
      )
    );
  }

  private buildCompanyContact() {
    const contact: Contact = new Contact();
    contact.mainMobilePhone = this.companyPhone.value;
    contact.email = this.companyEmail.value;
    return contact;
  }
  private buildAdminContact() {
    const contact: Contact = new Contact();
    contact.mainMobilePhone = this.adminPhone.value;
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
      this.district.value,
      this.districtName.value,
      this.otherAddress.value,
    )
  }

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
    }
  }

  private populateForm(data: SupplierCompanyModel) {
    if (data.company) {
      this.companyId.setValue(data.company.companyId);
      this.companyName.setValue(data.company.companyName);
      this.registrationNumber.setValue(data.company.registrationNumber);
      if (data.company.contact) {
        this.companyEmail.setValue(data.company.contact.email);
        this.companyPhone.setValue(data.company.contact.mainMobilePhone);
      }
      if (data.company.address) {
        this.region.setValue(data.company.address.regionCode);
        this.regionName.setValue(data.company.address.region);
        this.department.setValue(data.company.address.departmentCode);
        this.departmentName.setValue(data.company.address.department);
        this.municipality.setValue(data.company.address.municipalityCode);
        this.municipalityName.setValue(data.company.address.municipality);
        this.district.setValue(data.company.address.districtCode);
        this.districtName.setValue(data.company.address.district);
        this.otherAddress.setValue(data.company.address.otherAddress);
      }
    }
    if (data.companyAdmin) {
      this.adminId.setValue(data.companyAdmin.userId);
      this.adminFirstName.setValue(data.companyAdmin.firstName);
      this.adminLastName.setValue(data.companyAdmin.lastName);
      if (data.companyAdmin.contact) {
        this.adminPhone.setValue(data.companyAdmin.contact.mainMobilePhone);
      }
      this.adminCni.setValue(data.companyAdmin.userId);
    }

  }
}
