import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';

import {MatIconModule} from '@angular/material/icon';
import {AddressComponent} from '../../address/address.component';
import {ContactComponent} from '../../contact/contact.component';
import {MatButton} from '@angular/material/button';
import {triggerValidation} from '../../shared/utils/formUtils';
import {Contact} from '../../models/contact.model';
import {Address} from '../../models/address.model';
import {USER_STORAGE_KEY} from '../../models/account/login.model';
import {SessionModel} from '../../models/account/session.model';
import {CountryService} from '../../shared/services/country/country.service';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {Observable, Subscription, tap} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {TranslateModule} from '@ngx-translate/core';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {AgentService} from '../../shared/services/agent/agent.service';
import {AgentTypeModel} from '../../models/agent/agent-type.model';
import {MatAutocompleteTrigger, MatOption} from '@angular/material/autocomplete';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {AgentModel} from '../../models/agent/agent.model';
import {MatSelect} from '@angular/material/select';
import {CountryEnum} from '../../models/country/country.enum';
import {RegionModel} from '../../models/country/region.model';
import {DepartmentModel} from '../../models/country/department.model';
import {MunicipalityModel} from '../../models/country/municipality.model';
import {DistrictModelModel} from '../../models/country/district.model';

@Component({
  selector: 'app-agent-detail',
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
    MatSelect
  ],
  templateUrl: './agent-detail.component.html',
  standalone: true,
  styleUrl: './agent-detail.component.scss',
  providers: [LoadingService, provideNgxMask()]
})
export class AgentDetailComponent implements OnInit, OnDestroy {
  protected formBuilder = inject(FormBuilder);
  protected errorHandler = inject(ErrorHandlerService);
  protected agentService = inject(AgentService);
  protected countryService = inject(CountryService);
  protected loadingService = inject(LoadingService);
  protected notificationService = inject(NotificationService);
  form = this.createForm();
  private subscription: Subscription[] = [];
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  private agentData!: AgentModel;
  agentTypes: AgentTypeModel[] = [];
  errors: IFormGlobalError[] = [];
  regions: RegionModel[] = [];
  departments: DepartmentModel[] = [];
  municipalities: MunicipalityModel[] = [];
  districts: DistrictModelModel[] = [];

   private route = inject(ActivatedRoute);
   private router = inject(Router);
   private  _prefix: string = "app.form.errors.";
   private  _form_success: string = "app.form.success";
  private path = '/agents';
  private routeDataName = "agent"
   loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();


  ngOnInit(): void {
    this.getUserSessionData();
    this.countryService.setContact(null);
    this.countryService.setAddress(null);
    this.agentData = this.route.snapshot.data[this.routeDataName];
    this.subscription.push(this.regionValueChange$.subscribe(), this.departmentValueChange$.subscribe(), this.municipalityValueChange$.subscribe(), this.districtValueChange$.subscribe());
    this.loadCountryData().then(() => {
      const addressData = this.countryService.getAddress();
      this.loadAgentServices().then(value => {
        this.agentTypes = value;
      });
      if (this.agentData) {
        this.createdBy = this.agentData.createdBy;
        this.populateForm(this.agentData);
      }
    });



  }

  ngOnDestroy(): void {
    this.subscription.forEach(subscription => subscription.unsubscribe());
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
  get dateOfBirth(){
    return this.form.controls.dateOfBirth;
  }
  get placeOfBirth(){
    return this.form.controls.placeOfBirth;
  }
  get cni(){
    return this.form.controls.cni;
  }
  get mainMobilePhone() {
    return this.form.controls.mainMobilePhone;
  }
  get agentType() {
    return this.form.controls.agentType;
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

  async onCancel() {
    await this.router.navigate([this.path]);
  }

  async save(){
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const agent = this.convertFormToModel();
        if (agent.userId != null) {
         await this.agentService.updateAgent(agent);
         this.loadingService.decrementLoadingCount();
         this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
        } else {
          await this.agentService.createAgent(agent);
          this.loadingService.decrementLoadingCount();
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
        }
        await this.router.navigate([this.path]);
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

private createForm() {
    return this.formBuilder.group({
      userId: this.formBuilder.control<string | null>(null),
      firstName: this.formBuilder.control<string | null>(null),
      lastName: this.formBuilder.control<string | null>(null),
      dateOfBirth: this.formBuilder.control<Date | null>(null),
      placeOfBirth: this.formBuilder.control<string | null>(null),
      cni: this.formBuilder.control<string | null>(null),
      mainMobilePhone: this.formBuilder.control<string | null>(null),
      agentType: this.formBuilder.control<number | null>(null),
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

  private async loadAgentServices() {
    this.loadingService.initLoadingCount();
    try {
      const agentServicesData = await this.agentService.retrieveAgentTypes();
      this.loadingService.decrementLoadingCount();
      return agentServicesData;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return [];
    }
  }

  private setValidators() {
    this.firstName.setValidators(Validators.required);
    this.lastName.setValidators(Validators.required);
    this.cni.setValidators(Validators.required);
    this.mainMobilePhone.setValidators(Validators.required);
    this.agentType.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private convertFormToModel() {
    return new AgentModel(
      this.userId.value,
      this.firstName.value,
      this.lastName.value,
      this.dateOfBirth.value,
      this.placeOfBirth.value,
      this.cni.value,
      this.buildContactData(),
      this.agentType.value,
      this.buildAddressData(),
      this.createdBy,
      this.updatedBy,

    );
  }
  private buildContactData() {
    const contact: Contact = new Contact();
    contact.mainMobilePhone =  this.mainMobilePhone.value;
    return contact;
  }
  private buildAddressData() {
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
    if(json){
      const sessionModel =  JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
    }
  }

  private populateForm(agentData: AgentModel){
    this.userId.setValue(agentData.userId);
    this.firstName.setValue(agentData.firstName);
    this.lastName.setValue(agentData.lastName);
    this.dateOfBirth.setValue(agentData.dateOfBirth);
    this.placeOfBirth.setValue(agentData.placeOfBirth);
    this.cni.setValue(agentData.cni);
    if (agentData.contact) {
      this.mainMobilePhone.setValue(agentData.contact.mainMobilePhone);
    }
    this.agentType.setValue(agentData.agentTypeId);
    if (agentData.address) {
      this.region.setValue(agentData.address.regionCode);
      this.regionName.setValue(agentData.address.region);
      this.department.setValue(agentData.address.departmentCode);
      this.departmentName.setValue(agentData.address.department);
      this.municipality.setValue(agentData.address.municipalityCode);
      this.municipalityName.setValue(agentData.address.municipality);
      this.district.setValue(agentData.address.districtCode);
      this.districtName.setValue(agentData.address.district);
      this.otherAddress.setValue(agentData.address.otherAddress);
    }
    this.countryService.setAddress(agentData.address);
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
}
