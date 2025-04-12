import {Component, inject, OnDestroy, OnInit} from '@angular/core';

import {
  AbstractControl,
  ControlContainer,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {MatError, MatFormField, MatLabel} from '@angular/material/form-field';
import {MatOption, MatSelect} from '@angular/material/select';
import {RegionModel} from '../models/country/region.model';
import {DepartmentModel} from '../models/country/department.model';
import {CityModel} from '../models/country/city.model';
import {CountryEnum} from '../models/country/country.enum';
import {CountryService} from '../shared/services/country/country.service';
import {Subscription, tap} from 'rxjs';
import {MatInput} from '@angular/material/input';
import {Address} from '../models/address.model';
import {TranslateModule} from '@ngx-translate/core';
import {LoadingService} from '../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';

@Component({
  selector: 'app-address',
  imports: [
    ReactiveFormsModule,
    MatFormField,
    MatSelect,
    MatOption,
    MatLabel,
    MatInput,
    MatError,
    TranslateModule
  ],
  providers: [LoadingService],
  templateUrl: './address.component.html',
  standalone: true,
  styleUrl: './address.component.scss'
})
export class AddressComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private parentControl = inject(ControlContainer);
  private countryService = inject(CountryService);
  private loadingService = inject(LoadingService);
  private errorHandler = inject(ErrorHandlerService);
  private subscription: Subscription[] = [];
  parentFormGroup= this.parentControl.control as FormGroup;
  addressFormGroup = this.createAddressFormGroup();
  regions: RegionModel[] = [];
  departments: DepartmentModel[] = [];
  cities: CityModel[] = [];
  private  _prefix: string = "app.user.form.errors.";
  ngOnInit(): void {
    this.parentFormGroup = this.parentControl.control as FormGroup;
    this.parentFormGroup.addControl('address', this.addressFormGroup);
    this.subscription.push(this.regionValueChange$.subscribe(), this.departmentValueChange$.subscribe(), this.cityValueChange$.subscribe());
    this.loadCountryData().then(() => {
      const addressData = this.countryService.getAddress();
      if (addressData != null) {
        this.populateFormData(addressData);
      }
    });

  }

  ngOnDestroy(): void {
    this.subscription.forEach(subscription => subscription.unsubscribe());
  }

  get region() {
    return this.addressFormGroup.controls["region"];
  }
  get department() {
    return this.addressFormGroup.controls["department"];
  }
  get city() {
    return this.addressFormGroup.controls["city"];
  }
  get streetDistrict() {
    return this.addressFormGroup.controls["streetDistrict"];
  }
  get departmentName() {
    return this.addressFormGroup.controls["departmentName"];
  }
  get cityName() {
    return this.addressFormGroup.controls["cityName"];
  }
  get regionName() {
    return this.addressFormGroup.controls["regionName"];
  }

  private createAddressFormGroup() {
    return this.formBuilder.group({
      region: this.formBuilder.control<number | null>(null),
      regionName: this.formBuilder.control<string | null>(null),
      department: this.formBuilder.control<number | null>(null),
      departmentName: this.formBuilder.control<string | null>(null),
      city: this.formBuilder.control<number | null>(null),
      cityName: this.formBuilder.control<string | null>(null),
      streetDistrict: this.formBuilder.control<string | null>(null),
    });
  }

  getErrors(control: AbstractControl): string[] {
    if (this.isNotValid(control) && control.errors) {
      return Object.keys(control.errors as Object).map((key:string) => this._prefix + key);
    }
    return [];
  }

  isNotValid(control: AbstractControl) {
    return !control.valid && control.touched;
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
          this.cities = selectedDepartment.cities ?? [];
        }
      }
    })
  );
  cityValueChange$ = this.city.valueChanges.pipe(
    tap((newValue) => {
      if (newValue) {
        const selectedCity = this.cities.find((cit) => cit.cityId === +newValue);
        if(selectedCity) {
          this.cityName.setValue(selectedCity.name);
        }
      }
    })
  );
  setValidators() {
    this.streetDistrict.setValidators(Validators.required);
  }
  private async loadCountryData() {
    this.loadingService.initLoadingCount();
    try {
      const countryData = await this.countryService.getCountryData(CountryEnum.CODE);
      this.regions = countryData.regions ?? [];
      this.loadingService.decrementLoadingCount();
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      console.error(error);
    }
  }

  private populateFormData(addressData: Address) {
    this.region.setValue(addressData.regionCode);
    this.regionName.setValue(addressData.region);
    this.department.setValue(addressData.departmentCode);
    this.departmentName.setValue(addressData.department);
    this.city.setValue(addressData.cityCode);
    this.cityName.setValue(addressData.city);
    this.streetDistrict.setValue(addressData.streetDistrict);
  }
}

