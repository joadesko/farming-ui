import {Component, inject, OnDestroy, OnInit} from '@angular/core';

import {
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
import {MunicipalityModel} from '../models/country/municipality.model';
import {CountryEnum} from '../models/country/country.enum';
import {CountryService} from '../shared/services/country/country.service';
import {Subscription, tap} from 'rxjs';
import {MatInput} from '@angular/material/input';
import {Address} from '../models/address.model';
import {TranslateModule} from '@ngx-translate/core';
import {LoadingService} from '../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {DistrictModelModel} from '../models/country/district.model';
import {FormControlErrorsComponent} from '../shared/form-control-errors/form-control-errors.component';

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
    TranslateModule,
    FormControlErrorsComponent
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
  municipalities: MunicipalityModel[] = [];
  districts: DistrictModelModel[] = [];
  ngOnInit(): void {
    this.parentFormGroup = this.parentControl.control as FormGroup;
    this.parentFormGroup.addControl('address', this.addressFormGroup);
    this.subscription.push(this.regionValueChange$.subscribe(), this.departmentValueChange$.subscribe(),
      this.municipalityValueChange$.subscribe(), this.districtValueChange$.subscribe());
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
  get regionName() {
    return this.addressFormGroup.controls["regionName"];
  }

  get department() {
    return this.addressFormGroup.controls["department"];
  }
  get departmentName() {
    return this.addressFormGroup.controls["departmentName"];
  }
  get municipality() {
    return this.addressFormGroup.controls["municipality"];
  }
  get municipalityName() {
    return this.addressFormGroup.controls["municipalityName"];
  }
  get district() {
    return this.addressFormGroup.controls["district"];
  }
  get districtName() {
    return this.addressFormGroup.controls["districtName"];
  }
  get otherAddress() {
    return this.addressFormGroup.controls["otherAddress"];
  }


  private createAddressFormGroup() {
    return this.formBuilder.group({
      region: this.formBuilder.control<number | null>(null),
      regionName: this.formBuilder.control<string | null>(null),
      department: this.formBuilder.control<number | null>(null),
      departmentName: this.formBuilder.control<string | null>(null),
      municipality: this.formBuilder.control<number | null>(null),
      municipalityName: this.formBuilder.control<string | null>(null),
      district: this.formBuilder.control<number | null>(null),
      districtName: this.formBuilder.control<string | null>(null),
      otherAddress: this.formBuilder.control<string | null>(null),
    });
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
  setValidators() {
    this.region.setValidators(Validators.required);
    this.department.setValidators(Validators.required);
    this.municipality.setValidators(Validators.required);
    this.district.setValidators(Validators.required);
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
    }
  }

  private populateFormData(addressData: Address) {
    this.region.setValue(addressData.regionCode);
    this.regionName.setValue(addressData.region);
    this.department.setValue(addressData.departmentCode);
    this.departmentName.setValue(addressData.department);
    this.municipality.setValue(addressData.municipalityCode);
    this.municipalityName.setValue(addressData.municipality);
    this.district.setValue(addressData.districtCode);
    this.districtName.setValue(addressData.district);
    this.otherAddress.setValue(addressData.otherAddress);
  }
}

