import {Component, effect, inject, OnInit} from '@angular/core';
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
import {Router} from '@angular/router';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {Observable} from 'rxjs';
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
import {MatOption, MatSelect} from '@angular/material/select';
import {
  CampaignGovernmentAllocationFertilizerModel
} from '../../models/campaign/government-allocation/campaign-government-allocation-fertilizer.model';
import {
  GovernmentAllocationFertilizer
} from '../../models/campaign/government-allocation/government-allocation-fertilizer.model';
import {CampaignModel} from '../../models/campaign/campaign.model';

interface GovernmentAllocationFormModel {
  fertilizerTypeId: FormControl<number | null>,
  supplierPrice: FormControl<number | null>,
  subsidizedPrice: FormControl<number | null>,
  subsidyRate: FormControl<number | null>,
  sellingUnitPrice: FormControl<number | null>,
}

class GovernmentAllocationFertilizerFormData {
  constructor(public fertilizerTypeId: number | null = null, public supplierPrice: number | null = null, public subsidizedPrice: number | null = null, public subsidyRate: number | null = null, public sellingUnitPrice: number | null = null) {
  }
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
export class CampaignGovernmentAllocationComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private formGroupDirective = inject(FormGroupDirective);
  private stepper = inject(MatStepper);
  private errorHandler = inject(ErrorHandlerService);
  private campaignService = inject(CampaignService);
  private fertilizerTypeService = inject(FertilizerTypeService);
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  governmentAllocationForm = this.createGovernmentAllocationForm();
  private readonly _prefix: string = "app.campaign.form.errors.";
  private readonly campaign_not_found: string = "app.campaign.form.errors.CAMP00003";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  errors: IFormGlobalError[] = [];
  fertilizerTypes: FertilizerType[] = [];
  displayColumns: string[] = ['FERTILIZER_TYPE', 'SUPPLIER_PRICE', 'SUBSIDIZED_PRICE', 'SUBSIDY_RATE', 'SELLING_UNIT_PRICE', 'ACTION'];
  dataSource: MatTableDataSource<GovernmentAllocationFertilizerFormData> = new MatTableDataSource<GovernmentAllocationFertilizerFormData>([]);
  private campaignData!: CampaignModel;
  campaignPublished: boolean | null = null;

  constructor() {
    effect(() => {
      this.campaignData = this.campaignService.campaignSignal();
      if (this.campaignData.campaignId) {
        this.retrieveCampaignGovernmentAllocationData(this.campaignData.campaignId).then(data => {
          this.populateForm(data);
          if (this.campaignData.published) {
            this.campaignPublished = this.campaignData.published;
            this.governmentAllocationForm.disable();
          }
        })
      }
    });
  }

  ngOnInit(): void {
    this.formGroupDirective.form.addControl('governmentAllocationForm', this.governmentAllocationForm);
    this.loadFertilizeTypes().then(value => {
      this.fertilizerTypes = value;
    });
  }


  get governmentFertilizerAllocationArray() {
    return this.governmentAllocationForm.controls.governmentFertilizerAllocationArray as FormArray;
  }


  addAllocationFertilizerType() {
    const newAllocation: FormGroup = this.governmentAllocationToFormGroup(new GovernmentAllocationFertilizerFormData());
    this.governmentFertilizerAllocationArray.push(newAllocation);
    this.dataSource.data = this.formArrayToModel();
  }

  removeGovernmentFertilizerTypeAllocation(index: number) {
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

  onSubsidizedPriceChange($event: Event, index: number) {
    const supplierPrice = this.getSupplierPrice(index).value;
    const subsidizedPrice = Number(($event.target as HTMLInputElement).value);
    if (subsidizedPrice > 0 && supplierPrice > 0) {
      const subsidyRate = (subsidizedPrice / supplierPrice * 100).toFixed(2);
      const sellingUnitPrice = supplierPrice - subsidizedPrice;
      (this.governmentFertilizerAllocationArray.at(index) as FormGroup).controls['subsidyRate'].setValue(subsidyRate);
      (this.governmentFertilizerAllocationArray.at(index) as FormGroup).controls['sellingUnitPrice'].setValue(sellingUnitPrice);
    }
  }

  private formArrayToModel(): GovernmentAllocationFertilizerFormData[] {
    const data: GovernmentAllocationFertilizerFormData[] = [];
    for (const model of this.governmentFertilizerAllocationArray.controls as FormGroup<GovernmentAllocationFormModel>[]) {
      data.push(this.governmentAllocationFormToModel(model));
    }
    return data;
  }

  private governmentAllocationFormToModel = (form: FormGroup<GovernmentAllocationFormModel>): GovernmentAllocationFertilizerFormData =>
    new GovernmentAllocationFertilizerFormData(
      form.controls.fertilizerTypeId.value,
      form.controls.supplierPrice.value,
      form.controls.subsidizedPrice.value,
      form.controls.subsidyRate.value,
      form.controls.sellingUnitPrice.value,
    );

  private governmentAllocationToFormGroup(allocation: GovernmentAllocationFertilizerFormData) {
    return this.formBuilder.group<GovernmentAllocationFormModel>({
      fertilizerTypeId: this.formBuilder.control(allocation.fertilizerTypeId),
      supplierPrice: this.formBuilder.control(allocation.supplierPrice),
      subsidizedPrice: this.formBuilder.control(allocation.subsidizedPrice),
      subsidyRate: this.formBuilder.control({ value: allocation.subsidyRate, disabled: true }),
      sellingUnitPrice: this.formBuilder.control(  { value: allocation.sellingUnitPrice, disabled: true }
      ),

    });
  }

  getDisplayColumns() {
    if (!this.campaignPublished) {
      return this.displayColumns;
    }
    const displayColumnsCopy: String[] = [...this.displayColumns];
    const indexOf = displayColumnsCopy.indexOf("ACTION");
    if (indexOf > -1) {
      displayColumnsCopy.splice(indexOf, 1);
    }
    return displayColumnsCopy;
  }

  async onCancel() {
    await this.router.navigate(['/campaigns']);
  }

  onPrevious() {
    this.stepper.previous();
  }

  async saveGovernmentAllocation() {
    if (this.campaignData.campaignId) {
      if (this.campaignData.published) {
        await this.router.navigate(['/campaigns']);
      } else {
        this.errors = [];
        this.setValidators();
        if (this.governmentAllocationForm.valid) {
          this.loadingService.initLoadingCount();
          try {
            const governmentAllocation = this.convertFormToModel();
            await this.campaignService.handleGovernmentAllocation(governmentAllocation);
            this.loadingService.decrementLoadingCount();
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
    } else {
      this.errors.push(new IFormGlobalError(this.campaign_not_found));
    }

  }

  private createGovernmentAllocationForm() {
    return this.formBuilder.group({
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
      this.campaignData.campaignId,
      this.retrieveAllocationData(),
    );
  }


  private retrieveAllocationData(): GovernmentAllocationFertilizer[] {
    const data: GovernmentAllocationFertilizer[] = [];
    for (const formGroup of this.governmentFertilizerAllocationArray.controls as FormGroup<GovernmentAllocationFormModel>[]) {
      if (formGroup.controls['fertilizerTypeId'].value) {
        data.push(new GovernmentAllocationFertilizer(
          this.createFertilizerType(formGroup.controls.fertilizerTypeId.value),
          formGroup.controls.supplierPrice.value,
          formGroup.controls.subsidizedPrice.value,
          formGroup.controls.subsidyRate.value,
          formGroup.controls.sellingUnitPrice.value,
        ));
      }

    }
    return data
  }

  private createFertilizerType(id: number): FertilizerType {
    const name = this.fertilizerTypes.find(f => f.id === id)!.name
    return {id, name}
  }

  private populateForm(data: CampaignGovernmentAllocationFertilizerModel) {
    data.allocationData?.forEach((allocation) => {
      this.governmentFertilizerAllocationArray.push(this.governmentAllocationToFormGroup(this.createGovernmentAllocationFertilizerFormData(allocation)))
    });
    this.dataSource.data = this.formArrayToModel();
    if (this.dataSource.data.length === 0) {
      this.addAllocationFertilizerType();
    }
  }

  private createGovernmentAllocationFertilizerFormData(allocationFertilizer: GovernmentAllocationFertilizer): GovernmentAllocationFertilizerFormData {
    return new GovernmentAllocationFertilizerFormData(
      allocationFertilizer.fertilizerType?.id,
      allocationFertilizer.supplierPrice,
      allocationFertilizer.subsidizedPrice,
      allocationFertilizer.subsidyRate,
      allocationFertilizer.sellingUnitPrice,
    );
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

  private async retrieveCampaignGovernmentAllocationData(campaignId: number): Promise<CampaignGovernmentAllocationFertilizerModel> {
    this.loadingService.initLoadingCount();
    try {
      const data = await this.campaignService.retrieveCampaignGovernmentAllocation(campaignId);
      this.loadingService.decrementLoadingCount();
      return data;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return new CampaignGovernmentAllocationFertilizerModel();
    }
  }

}

