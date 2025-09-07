import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {ErrorHandlerService} from '../../../shared/services/errorHandler/errorHandler.service';
import {CountryService} from '../../../shared/services/country/country.service';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {Observable, Subscription, tap} from 'rxjs';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../../shared/form-global-errors/form-global-errors.component';
import {RegionModel} from '../../../models/country/region.model';
import {DepartmentModel} from '../../../models/country/department.model';
import {MunicipalityModel} from '../../../models/country/municipality.model';
import {DistrictModelModel} from '../../../models/country/district.model';
import {LoadingStatusEnum} from '../../../shared/enum/loadingStatus.enum';
import {CountryEnum} from '../../../models/country/country.enum';
import {
  CompanyServicePointModel,
  ServicePointAddress
} from '../../../models/company/service-point/company-service-point.model';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogConfig,
  MatDialogContent,
  MatDialogRef
} from '@angular/material/dialog';
import {FormControlErrorsComponent} from '../../../shared/form-control-errors/form-control-errors.component';
import {
  LoadingContainerComponent
} from '../../../shared/loading-container/loading-container/loading-container.component';
import {MatButton} from '@angular/material/button';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatError, MatFormField, MatLabel} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {NgxMaskDirective} from 'ngx-mask';
import {TranslatePipe} from '@ngx-translate/core';
import {triggerValidation} from '../../../shared/utils/formUtils';
import {ServicePointService} from '../../../shared/services/company/service-point/service-point.service';

@Component({
  selector: 'app-service-point-detail',
  imports: [
    FormControlErrorsComponent,
    FormGlobalErrorsComponent,
    LoadingContainerComponent,
    MatButton,
    MatCard,
    MatCardActions,
    MatCardContent,
    MatCardHeader,
    MatCardTitle,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    MatOption,
    MatSelect,
    NgxMaskDirective,
    ReactiveFormsModule,
    TranslatePipe,
    MatDialogContent,
    MatDialogActions
  ],
  templateUrl: './service-point-detail.component.html',
  standalone: true,
  styleUrl: './service-point-detail.component.scss',
  providers: [LoadingService]

})
export class ServicePointDetailComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandlerService);
  private servicePointService = inject(ServicePointService);
  private countryService = inject(CountryService);
  private loadingService = inject(LoadingService);
  private subscription: Subscription[] = [];
  form = this.createForm();
  errors: IFormGlobalError[] = [];
  regions: RegionModel[] = [];
  departments: DepartmentModel[] = [];
  municipalities: MunicipalityModel[] = [];
  districts: DistrictModelModel[] = [];

  private _prefix: string = "app.form.errors.";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  data = inject<CompanyServicePointModel>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<ServicePointDetailComponent>>(MatDialogRef);

  ngOnInit(): void {
    this.subscription.push(this.regionValueChange$.subscribe(), this.departmentValueChange$.subscribe(),
      this.municipalityValueChange$.subscribe(), this.districtValueChange$.subscribe());
    this.loadCountryData().then(() => {
      this.populateForm(this.data);
    });
  }

  ngOnDestroy(): void {
    this.subscription.forEach(subscription => subscription.unsubscribe());
  }

  get servicePointId() {
    return this.form.controls.servicePointId;
  }

  get name() {
    return this.form.controls.name;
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


  async save() {
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const servicePoint = this.convertFormToModel();
        if (servicePoint.servicePointId) {
          await this.servicePointService.updateServicePoint(servicePoint);
          this.loadingService.decrementLoadingCount();
        } else {
          await this.servicePointService.createServicePoint(servicePoint);
          this.loadingService.decrementLoadingCount();
        }
        this.dialogRef.close(true);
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

  async onCancel() {
    this.dialogRef.close();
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
          this.districts = selectedMunicipality.districts ?? [];
        }
      }
    })
  );
  districtValueChange$ = this.district.valueChanges.pipe(
    tap((newValue) => {
      if (newValue) {
        const selectedDistrict = this.districts.find((dis) => dis.districtId === +newValue);
        if (selectedDistrict) {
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
      servicePointId: this.formBuilder.control<number | null>(null),
      name: this.formBuilder.control<string | null>(null),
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

  private setValidators() {
    this.name.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private populateForm(data: CompanyServicePointModel) {
    if (data.servicePointId) {
      this.servicePointId.setValue(data.servicePointId);
      this.name.setValue(data.name);
      if (data.address) {
        this.region.setValue(data.address.regionCode);
        this.regionName.setValue(data.address.region);
        this.department.setValue(data.address.departmentCode);
        this.departmentName.setValue(data.address.department);
        this.municipality.setValue(data.address.municipalityCode);
        this.municipalityName.setValue(data.address.municipality);
        this.district.setValue(data.address.districtCode);
        this.districtName.setValue(data.address.district);
        this.otherAddress.setValue(data.address.otherAddress);
      }
    }
  }

  private convertFormToModel() {
    return new CompanyServicePointModel(
      this.servicePointId.value,
      this.data.companyId,
      this.name.value,
      this.buildServicePointAddress()
    );
  }

  private buildServicePointAddress() {
    return new ServicePointAddress(
      this.region.value,
      this.regionName.value,
      this.department.value,
      this.departmentName.value,
      this.municipality.value,
      this.municipalityName.value,
      this.district.value,
      this.districtName.value,
      this.otherAddress.value
    )
  }
}

export function openServicePointModal(dialog: MatDialog, data: CompanyServicePointModel | null) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.width = '700px';
  config.data = data;
  const dialogRef = dialog.open(ServicePointDetailComponent, config);
  return dialogRef.afterClosed();
}
