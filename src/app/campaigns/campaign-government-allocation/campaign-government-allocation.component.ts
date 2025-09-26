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
import {MatStepper} from '@angular/material/stepper';
import {MatButton, MatFabButton} from '@angular/material/button';
import {MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {TranslateModule} from '@ngx-translate/core';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {NgxMaskDirective} from 'ngx-mask';
import {MatOption, MatSelect} from '@angular/material/select';
import {CampaignModel} from '../../models/campaign/campaign.model';
import {
  CampaignGovernmentAllocationFertilizerModel
} from '../../models/campaign/government-allocation/campaign-government-allocation-fertilizer.model';
import {
  GovernmentAllocationFertilizer
} from '../../models/campaign/government-allocation/government-allocation-fertilizer.model';
import {instanceToInstance} from 'class-transformer';

interface GovernmentAllocationFormModel {
  fertilizerTypeId: FormControl<number |null>,
  fertilizerTypeName: FormControl<string | null>,
  supplierPrice: FormControl<number | null>,
  subsidizedPrice: FormControl<number | null>,
  subsidyRate: FormControl<number | null>,
  sellingUnitPrice: FormControl<number | null>,
}

class GovernmentAllocationFertilizerFormData {
  constructor(public fertilizerTypeId: number | null = null, public fertilizerTypeName: string | null = null, public supplierPrice: number | null = null, public subsidizedPrice: number | null = null, public subsidyRate: number | null = null, public sellingUnitPrice: number | null = null) {}
}

@Component({
  selector: 'app-campaign-government-allocation',
  imports: [
    MatCardTitle,
    MatCardHeader,
    ReactiveFormsModule,
    MatCardContent,
    MatFormField,
    MatInput,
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
  templateUrl: './campaign-government-allocation.component.html',
  standalone: true,
  styleUrl: './campaign-government-allocation.component.scss'
})
export class CampaignGovernmentAllocationComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private formGroupDirective = inject(FormGroupDirective);
  private stepper = inject(MatStepper);
  private errorHandler = inject(ErrorHandlerService);
  private campaignService = inject(CampaignService);
  private fertilizerTypeService = inject(FertilizerTypeService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  private notificationService = inject(NotificationService);
  governmentAllocationForm = this.createGovernmentAllocationForm();
  private readonly _prefix: string = "app.campaign.form.errors.";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  errors: IFormGlobalError[] = [];
  fertilizerTypes: FertilizerType[] = [];
  displayColumns: string[] = ['FERTILIZER_TYPE', 'SUPPLIER_PRICE', 'SUBSIDIZED_PRICE', 'SUBSIDY_RATE', 'SELLING_UNIT_PRICE', 'ACTION'];
  dataSource: MatTableDataSource<GovernmentAllocationFertilizerFormData> = new MatTableDataSource<GovernmentAllocationFertilizerFormData>([]);
  private campaignData!: CampaignModel | null;
  private subscription: Subscription[] = [];

  ngOnInit(): void {
    this.formGroupDirective.form.addControl('governmentAllocationForm', this.governmentAllocationForm);
    this.campaignData = this.campaignService.getCampaign();
    this.subscription.push(this.fertilizerTypeChange$.subscribe());

    // if (!this.campaignData) {
    //   console.log("test")
    //   this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
    //   //this.populateForm(this.campaignData);
    // }
    this.loadFertilizeTypes().then(value => {
      this.fertilizerTypes = value;
    });
  }

  ngOnDestroy(): void {
    this.subscription.forEach(subscription => subscription.unsubscribe());
  }

  get governmentAllocationId(){
    return this.governmentAllocationForm.controls.governmentAllocationId;
  }

  get governmentFertilizerAllocationArray(){
    return this.governmentAllocationForm.controls.governmentFertilizerAllocationArray as FormArray;
  }


  onAddAllocationFertilizerType() {
    const newAllocation: FormGroup = this.governmentAllocationToFormGroup(new GovernmentAllocationFertilizerFormData());
    this.governmentFertilizerAllocationArray.push(newAllocation);
    this.dataSource.data = this.formArrayToModel();
  }

  removeGovernmentFertilizerTYpeAllocation(index: number) {
    this.governmentFertilizerAllocationArray.removeAt(index);
    this.dataSource.data = this.formArrayToModel();
  }

  getFertilizerType(index: number) {
    return (this.governmentFertilizerAllocationArray.at(index) as FormGroup).controls['fertilizerTypeId'] as FormGroup;
  }
  getSupplierPrice(index: number) {
    return (this.governmentFertilizerAllocationArray.at(index) as FormGroup).controls['supplierPrice'] as FormGroup;
  }
  getSubsidizedPrice(index: number) {
    return (this.governmentFertilizerAllocationArray.at(index) as FormGroup).controls['subsidizedPrice'] as FormGroup;
  }

  getSubsidyRate(index: number) {
    return (this.governmentFertilizerAllocationArray.at(index) as FormGroup).controls['subsidyRate'] as FormGroup;
  }
  getSellingUnitPrice(index: number) {
    return (this.governmentFertilizerAllocationArray.at(index) as FormGroup).controls['sellingUnitPrice'] as FormGroup;
  }

  fertilizerTypeChange$ = merge(
    ...this.governmentFertilizerAllocationArray.controls.map(control => {
      const formGroup = control as FormGroup<GovernmentAllocationFormModel>;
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

  private formArrayToModel(): GovernmentAllocationFertilizerFormData[] {
    const data: GovernmentAllocationFertilizerFormData[] = [];
    for (const model of this.governmentFertilizerAllocationArray.controls as FormGroup<GovernmentAllocationFormModel>[]) {
      data.push(this.governmentAllocationFormToModel(model));
    }
    // this.governmentFertilizerAllocationArray.controls.forEach(model  => {
    //   data.push(this.governmentAllocationFormToModel(model as FormGroup<GovernmentAllocationFormModel>));
    // });
    return data;
  }

  private governmentAllocationFormToModel = (form: FormGroup<GovernmentAllocationFormModel>): GovernmentAllocationFertilizerFormData =>
    new GovernmentAllocationFertilizerFormData(
      form.controls.fertilizerTypeId.value,
      form.controls.fertilizerTypeName.value,
      form.controls.supplierPrice.value,
      form.controls.subsidizedPrice.value,
      form.controls.subsidyRate.value,
      form.controls.sellingUnitPrice.value,
    );

  private governmentAllocationToFormGroup (allocation: GovernmentAllocationFertilizerFormData) {
    return this.formBuilder.group<GovernmentAllocationFormModel>({
      fertilizerTypeId: this.formBuilder.control(allocation.fertilizerTypeId),
      fertilizerTypeName: this.formBuilder.control(allocation.fertilizerTypeName),
      supplierPrice: this.formBuilder.control(allocation.supplierPrice),
      subsidizedPrice: this.formBuilder.control(allocation.subsidizedPrice),
      subsidyRate: this.formBuilder.control(allocation.subsidyRate),
      sellingUnitPrice: this.formBuilder.control(allocation.sellingUnitPrice),
    });

  }

  async onCancel() {
    await this.router.navigate(['/campaigns']);
  }

  saveGovernmentAllocation() {
    this.errors = [];
    this.setValidators();
    if (this.governmentAllocationForm.valid) {
      const governmentAllocation  = this.convertFormToModel();
      console.log(this.governmentAllocationForm);
      console.log(instanceToInstance(governmentAllocation));
      this.stepper.next();
    } else {
      this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
    }

  }
  private createGovernmentAllocationForm() {
    return this.formBuilder.group({
      governmentAllocationId: this.formBuilder.control<number | null>(null),
      governmentFertilizerAllocationArray: this.formBuilder.array([] as FormGroup<GovernmentAllocationFormModel>[]),
    });
  }

  private setValidators() {
    this.governmentFertilizerAllocationArray.setValidators(Validators.required);
    for (const allocation of this.governmentFertilizerAllocationArray.controls as FormGroup<GovernmentAllocationFormModel>[]) {
      allocation.controls['fertilizerTypeId'].setValidators(Validators.required);
      allocation.controls['supplierPrice'].setValidators(Validators.required);
      allocation.controls['subsidyRate'].setValidators(Validators.required);
      allocation.controls['sellingUnitPrice'].setValidators(Validators.required);
      allocation.controls['subsidizedPrice'].setValidators(Validators.required);
    }
    triggerValidation(this.governmentAllocationForm);
  }

  private convertFormToModel() {
    return new CampaignGovernmentAllocationFertilizerModel(
      this.governmentAllocationId.value,
      1,
      this.retrieveAllocationData(),
    );
  }


  private retrieveAllocationData(): GovernmentAllocationFertilizer[]  {
    const data: GovernmentAllocationFertilizer[] = [];
    for (const formGroup of this.governmentFertilizerAllocationArray.controls as FormGroup<GovernmentAllocationFormModel>[]) {
      if (formGroup.controls['fertilizerTypeId'].value && formGroup.controls['fertilizerTypeName'].value) {
        data.push(new GovernmentAllocationFertilizer(
          this.createFertilizerType(formGroup.controls.fertilizerTypeId.value, formGroup.controls.fertilizerTypeName.value),
          formGroup.controls.supplierPrice.value,
          formGroup.controls.subsidizedPrice.value,
          formGroup.controls.subsidyRate.value,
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

