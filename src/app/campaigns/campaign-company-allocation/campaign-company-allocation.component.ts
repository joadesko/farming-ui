import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {CampaignService} from '../../shared/services/campaign/campaign.service';
import {FertilizerTypeService} from '../../shared/services/fertilizer-type/fertilizer-type.service';
import {ActivatedRoute, Router} from '@angular/router';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {CampaignStepModel} from '../../models/campaign/campaign-step.model';
import {merge, Observable, Subscription, tap} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {FertilizerType} from '../../models/fertilizer-type/fertilizer-type.model';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatNoDataRow,
  MatRow,
  MatRowDef,
  MatTable,
  MatTableDataSource
} from '@angular/material/table';
import {triggerValidation} from '../../shared/utils/formUtils';
import {MatStep, MatStepLabel, MatStepper, MatStepperNext, MatStepperPrevious} from '@angular/material/stepper';
import {MatButton, MatFabButton} from '@angular/material/button';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {TranslateModule, TranslatePipe} from '@ngx-translate/core';
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';
import {CdkTextareaAutosize} from '@angular/cdk/text-field';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from '@angular/material/datepicker';
import {MatError, MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatInput, MatInputModule, MatLabel, MatSuffix} from '@angular/material/input';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {MatIcon, MatIconModule} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {NgxMaskDirective} from 'ngx-mask';
import {MatOption, MatSelect} from '@angular/material/select';
import {CampaignModel} from '../../models/campaign/campaign.model';
import {
  CampaignGovernmentAllocationFertilizerModel
} from '../../models/campaign/government-allocation/campaign-government-allocation-fertilizer.model';
import {instanceToInstance} from 'class-transformer';
import {SupplierCompanyService} from '../../shared/services/supplier-company/supplier-company.service';
import {
  CompanyAllocationFertilizerModel
} from '../../models/campaign/company-allocation/company-allocation-fertilizer.model';
import {CompanyModel} from '../../models/company/company.model';
import {
  CampaignCompanyAllocationFertilizerModel
} from '../../models/campaign/company-allocation/campaign-company-allocation-fertilizer.model';

interface CompanyAllocationFormModel {
  fertilizerTypeId: FormControl<number |null>,
  fertilizerTypeName: FormControl<string | null>,
  grantedQuantity: FormControl<number | null>,
  sellingUnitPrice: FormControl<number | null>,
}

class CompanyAllocationFertilizerFormData {
  constructor(public fertilizerTypeId: number | null = null, public fertilizerTypeName: string | null = null, public grantedQuantity: number | null = null, public sellingUnitPrice: number | null = null) {}
}


@Component({
  selector: 'app-campaign-company-allocation',
  imports: [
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
    MatCardActions,
    MatButton,
    LoadingContainerComponent,
    FormGlobalErrorsComponent,
    TranslateModule,
    MatOption,
    FormControlErrorsComponent,
    MatSelect,
    MatCell,
    MatHeaderCell,
    MatTable,
    MatCellDef,
    MatHeaderCellDef,
    MatHeaderRow,
    MatRow,
    MatNoDataRow,
    MatRowDef,
    MatHeaderRowDef,
    MatTooltip,
    MatColumnDef,
    MatFabButton
  ],
  templateUrl: './campaign-company-allocation.component.html',
  standalone: true,
  styleUrl: './campaign-company-allocation.component.scss'
})
export class CampaignCompanyAllocationComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private formGroupDirective = inject(FormGroupDirective);
  private stepper = inject(MatStepper);
  private errorHandler = inject(ErrorHandlerService);
  private campaignService = inject(CampaignService);
  private supplierCompanyService = inject(SupplierCompanyService);
  private fertilizerTypeService = inject(FertilizerTypeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  private notificationService = inject(NotificationService);
  companyAllocationForm = this.createCompanyAllocationForm();
  private readonly _prefix: string = "app.campaign.form.errors.";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  errors: IFormGlobalError[] = [];
  suppliers: CompanyModel[] = [];
  fertilizerTypes: FertilizerType[] = [];
  displayColumns: string[] = ['FERTILIZER_TYPE', 'GRANTED_QUANTITY', 'SELLING_UNIT_PRICE', 'ACTION'];
  dataSource: MatTableDataSource<CompanyAllocationFertilizerFormData> = new MatTableDataSource<CompanyAllocationFertilizerFormData>([]);
  private campaignData!: CampaignModel | null;
  private subscription: Subscription[] = [];

  ngOnInit(): void {
    this.formGroupDirective.form.addControl('companyAllocationForm', this.companyAllocationForm);
    this.campaignData = this.campaignService.getCampaign();
    this.subscription.push(this.companyValueChange$.subscribe(), this.fertilizerTypeChange$.subscribe());

    // if (!this.campaignData) {
    //   console.log("test")
    //   this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
    //   //this.populateForm(this.campaignData);
    // }
    this.loadSuppliers().then(value => {
      this.suppliers = value;
    });

    this.loadFertilizeTypes().then(value => {
      this.fertilizerTypes = value;
    });
  }

  ngOnDestroy(): void {
    this.subscription.forEach(subscription => subscription.unsubscribe());
  }

  get companyAllocationId(){
    return this.companyAllocationForm.controls.companyAllocationId;
  }

  get companyId(){
    return this.companyAllocationForm.controls.companyId;
  }

  get companyFertilizerAllocationArray(){
    return this.companyAllocationForm.controls.companyFertilizerAllocationArray as FormArray;
  }


  onAddAllocationFertilizerType() {
    const newAllocation: FormGroup = this.companyAllocationToFormGroup(new CompanyAllocationFertilizerFormData());
    this.companyFertilizerAllocationArray.push(newAllocation);
    this.dataSource.data = this.formArrayToModel();
  }

  removeGovernmentFertilizerTYpeAllocation(index: number) {
    this.companyFertilizerAllocationArray.removeAt(index);
    this.dataSource.data = this.formArrayToModel();
  }

  getFertilizerType(index: number) {
    return (this.companyFertilizerAllocationArray.at(index) as FormGroup).controls['fertilizerTypeId'] as FormGroup;
  }

  getGrantedQuantity(index: number) {
    return (this.companyFertilizerAllocationArray.at(index) as FormGroup).controls['grantedQuantity'] as FormGroup;
  }
  getSellingUnitPrice(index: number) {
    return (this.companyFertilizerAllocationArray.at(index) as FormGroup).controls['sellingUnitPrice'] as FormGroup;
  }

  companyValueChange$ = this.companyId.valueChanges.pipe(
    tap((newValue) => {
      if (newValue) {
          this.companyFertilizerAllocationArray.reset();
          this.dataSource.data = this.formArrayToModel();
      }
    })
  );

  fertilizerTypeChange$ = merge(
    ...this.companyFertilizerAllocationArray.controls.map(control => {
      const formGroup = control as FormGroup<CompanyAllocationFormModel>;
      return formGroup.controls.fertilizerTypeId.valueChanges.pipe(
        tap((newValue) => {
          if (newValue) {
            formGroup.controls.fertilizerTypeName.setValue(
              this.fertilizerTypes.find(f => f.id === newValue)!.name
            );
          }
        })
      );
    })
  );

  private formArrayToModel(): CompanyAllocationFertilizerFormData[] {
    const data: CompanyAllocationFertilizerFormData[] = [];
    for (const model of this.companyFertilizerAllocationArray.controls as FormGroup<CompanyAllocationFormModel>[]) {
      data.push(this.governmentAllocationFormToModel(model));
    }
    return data;
  }

  private governmentAllocationFormToModel = (form: FormGroup<CompanyAllocationFormModel>): CompanyAllocationFertilizerFormData =>
    new CompanyAllocationFertilizerFormData(
      form.controls.fertilizerTypeId.value,
      form.controls.fertilizerTypeName.value,

      form.controls.sellingUnitPrice.value,
    );

  private companyAllocationToFormGroup (allocation: CompanyAllocationFertilizerFormData) {
    return this.formBuilder.group<CompanyAllocationFormModel>({
      fertilizerTypeId: this.formBuilder.control(allocation.fertilizerTypeId),
      fertilizerTypeName: this.formBuilder.control(allocation.fertilizerTypeName),
      grantedQuantity: this.formBuilder.control(allocation.grantedQuantity),
      sellingUnitPrice: this.formBuilder.control(allocation.sellingUnitPrice),
    });

  }

  async onCancel() {
    await this.router.navigate(['/campaigns']);
  }

  saveCompanyAllocation() {
    this.errors = [];
    this.setValidators();
    if (this.companyAllocationForm.valid) {
      const companyAllocation  = this.convertFormToModel();
      console.log(this.companyAllocationForm);
      console.log(instanceToInstance(companyAllocation));
    } else {
      this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
    }

  }
  private createCompanyAllocationForm() {
    return this.formBuilder.group({
      companyAllocationId: this.formBuilder.control<number | null>(null),
      companyId: this.formBuilder.control<number | null>(null),
      companyFertilizerAllocationArray: this.formBuilder.array([] as FormGroup<CompanyAllocationFormModel>[]),
    });
  }

  private setValidators() {
    this.companyFertilizerAllocationArray.setValidators(Validators.required);
    for (const allocation of this.companyFertilizerAllocationArray.controls as FormGroup<CompanyAllocationFormModel>[]) {
      allocation.controls['fertilizerTypeId'].setValidators(Validators.required);
      allocation.controls['grantedQuantity'].setValidators(Validators.required);
      allocation.controls['sellingUnitPrice'].setValidators(Validators.required);
    }
    triggerValidation(this.companyAllocationForm);
  }

  private convertFormToModel() {
    return new CampaignCompanyAllocationFertilizerModel(
      this.companyAllocationId.value,
      1,
      1,
      this.retrieveAllocationData(),
    );
  }


  private retrieveAllocationData(): CompanyAllocationFertilizerModel[]  {
    const data: CompanyAllocationFertilizerModel[] = [];
    for (const formGroup of this.companyFertilizerAllocationArray.controls as FormGroup<CompanyAllocationFormModel>[]) {
      if (formGroup.controls['fertilizerTypeId'].value && formGroup.controls['fertilizerTypeName'].value) {
        data.push(new CompanyAllocationFertilizerModel(
          this.createFertilizerType(formGroup.controls.fertilizerTypeId.value, formGroup.controls.fertilizerTypeName.value),
          formGroup.controls.grantedQuantity.value,
          formGroup.controls.sellingUnitPrice.value,
        ));
      }

    }
    return data
  }
  private createFertilizerType(id: number, name: string): FertilizerType {
    return {id, name};
  }

  private populateForm(data: CampaignStepModel) {


  }

  private async loadSuppliers() {
    this.loadingService.initLoadingCount();
    try {
      const data = await this.supplierCompanyService.retrieveAllCompanies();
      this.loadingService.decrementLoadingCount();
      return data;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return [];
    }
  }
  private async loadFertilizeTypes() {
    this.loadingService.initLoadingCount();
    try {
      const data = await this.fertilizerTypeService.retrieveAllFertilizerTypes();
      this.loadingService.decrementLoadingCount();
      return data;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return [];
    }
  }


}

