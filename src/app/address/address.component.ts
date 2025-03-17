import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {
  AbstractControl,
  ControlContainer,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule, Validators
} from '@angular/forms';
import {MatError, MatFormField, MatLabel} from '@angular/material/form-field';
import {MatOption, MatSelect} from '@angular/material/select';
import {CountryModel} from '../models/country/country.model';
import {RegionModel} from '../models/country/region.model';
import {DepartmentModel} from '../models/country/department.model';
import {CityModel} from '../models/country/city.model';
import {CountryEnum} from '../models/country/country.enum';
import {MessagesService} from '../messages/messages.service';
import {CountryService} from '../shared/services/country/country.service';
import {Subscription, tap} from 'rxjs';
import {MatInput} from '@angular/material/input';
import {Address} from '../models/address.model';

interface AddressForm {
  countryCode: FormControl<string | null>;
  country: FormControl<string | null>;
  regionCode: FormControl<number | null>;
  region: FormControl<string | null>;
  departmentCode: FormControl<number | null>;
  department: FormControl<string | null>;
  cityCode: FormControl<number | null>;
  city: FormControl<string | null>;
  streetDistrict: FormControl<string | null>;
}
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

  ],
  templateUrl: './address.component.html',
  standalone: true,
  styleUrl: './address.component.scss'
})
export class AddressComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private parentControl = inject(ControlContainer);
  private messageService = inject(MessagesService);
  private countryService = inject(CountryService);
  private subscription: Subscription[] = [];
  parentFormGroup= this.parentControl.control as FormGroup;
  addressFormGroup = this.createAddressFormGroup();
  countryData!: CountryModel;
  regions: RegionModel[] = [];
  departments: DepartmentModel[] = [];
  cities: CityModel[] = [];
  ngOnInit(): void {
    this.parentFormGroup = this.parentControl.control as FormGroup;
    this.parentFormGroup.addControl('address', this.addressFormGroup);
    this.subscription.push(this.regionValueChange$.subscribe(), this.departmentValueChange$.subscribe(), this.cityValueChange$.subscribe())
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

  get country() {
    return this.addressFormGroup.controls["country"];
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
  get countryName() {
    return this.addressFormGroup.controls["countryName"];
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
      country: this.formBuilder.control<string | null>(null),
      countryName: this.formBuilder.control<string | null>(null),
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
      return Object.keys(control.errors as Object).map((key:string) => "Ce champ est obligatoire.");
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
    try {
      this.countryData = await this.countryService.getCountryData(CountryEnum.SENEGAL);
      this.regions = this.countryData?.regions ?? [];
    } catch (error) {
      this.messageService.showMessage(`Error during loading country data!`, "error")
      console.error(error);
    }
  }

  private populateFormData(addressData: Address) {
    this.country.setValue(addressData.countryCode);
    this.countryName.setValue(addressData.country);
    this.region.setValue(addressData.regionCode);
    this.regionName.setValue(addressData.region);
    this.department.setValue(addressData.departmentCode);
    this.departmentName.setValue(addressData.department);
    this.city.setValue(addressData.cityCode);
    this.cityName.setValue(addressData.city);
    this.streetDistrict.setValue(addressData.streetDistrict);
  }
}

