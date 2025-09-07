import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {CountryService} from '../../shared/services/country/country.service';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {Observable, Subscription, tap} from 'rxjs';
import {SupplierCompanyModel} from '../../models/supplier-company/supplier-company.model';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {RegionModel} from '../../models/country/region.model';
import {DepartmentModel} from '../../models/country/department.model';
import {MunicipalityModel} from '../../models/country/municipality.model';
import {DistrictModelModel} from '../../models/country/district.model';
import {ActivatedRoute} from '@angular/router';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {CountryEnum} from '../../models/country/country.enum';
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {MatIconModule} from '@angular/material/icon';
import {ContactComponent} from '../../contact/contact.component';
import {AddressComponent} from '../../address/address.component';
import {MatButton} from '@angular/material/button';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {TranslateModule} from '@ngx-translate/core';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {AsyncPipe} from '@angular/common';
import {MatAutocomplete, MatAutocompleteTrigger} from '@angular/material/autocomplete';
import {MatOption, MatSelect} from '@angular/material/select';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';

@Component({
  selector: 'app-company-detail',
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
  templateUrl: './company-detail.component.html',
  standalone: true,
  styleUrl: './company-detail.component.scss',
  providers: [LoadingService, provideNgxMask()]

})
export class CompanyDetailComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandlerService);
  private countryService = inject(CountryService);
  private loadingService = inject(LoadingService);
  private subscription: Subscription[] = [];
  form = this.createForm();
  private supplierCompanyData!: SupplierCompanyModel;
  errors: IFormGlobalError[] = [];
  regions: RegionModel[] = [];
  departments: DepartmentModel[] = [];
  municipalities: MunicipalityModel[] = [];
  districts: DistrictModelModel[] = [];

  private route = inject(ActivatedRoute);
  private routeDataName = "company"
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();


  ngOnInit(): void {
    this.subscription.push(this.regionValueChange$.subscribe(), this.departmentValueChange$.subscribe(),
      this.municipalityValueChange$.subscribe(), this.districtValueChange$.subscribe());
    this.loadCountryData().then(() => {
      this.supplierCompanyData = this.route.snapshot.data[this.routeDataName];
      if (this.supplierCompanyData) {
        this.populateForm(this.supplierCompanyData);
        this.form.disable();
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
      this.adminCni.setValue(data.companyAdmin.cni);
    }

  }
}

