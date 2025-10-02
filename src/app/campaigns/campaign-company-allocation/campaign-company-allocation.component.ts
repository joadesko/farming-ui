import {Component, computed, effect, inject, OnDestroy, OnInit} from '@angular/core';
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
import {NotificationService} from '../../shared/services/notification/notification.service';
import {Observable, Subscription, tap} from 'rxjs';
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
  MatTableDataSource,
} from '@angular/material/table';
import {triggerValidation} from '../../shared/utils/formUtils';
import {MatStepper} from '@angular/material/stepper';
import {MatButton, MatFabButton} from '@angular/material/button';
import {MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {TranslateModule} from '@ngx-translate/core';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatInput, MatInputModule, MatLabel} from '@angular/material/input';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {MatOption, MatSelect, MatSelectChange} from '@angular/material/select';
import {SupplierCompanyService} from '../../shared/services/supplier-company/supplier-company.service';
import {
  CompanyAllocationFertilizerModel
} from '../../models/campaign/company-allocation/company-allocation-fertilizer.model';
import {CompanyModel} from '../../models/company/company.model';
import {
  CampaignCompanyAllocationFertilizerModel
} from '../../models/campaign/company-allocation/campaign-company-allocation-fertilizer.model';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {MatDialog} from '@angular/material/dialog';
import {openConfirmationModal} from '../../confirmation/confirmation.component';
import {CampaignModel} from '../../models/campaign/campaign.model';
import {
  CampaignGovernmentAllocationFertilizerModel
} from '../../models/campaign/government-allocation/campaign-government-allocation-fertilizer.model';
import {
  GovernmentAllocationFertilizer
} from '../../models/campaign/government-allocation/government-allocation-fertilizer.model';

interface CompanyAllocationFormModel {
  fertilizerTypeId: FormControl<number | null>,
  grantedQuantity: FormControl<number | null>,
  sellingUnitPrice: FormControl<number | null>,
}

class CompanyAllocationFertilizerFormData {
  constructor(public fertilizerTypeId: number | null = null, public grantedQuantity: number | null = null, public sellingUnitPrice: number | null = null) {
  }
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
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  private notificationService = inject(NotificationService);
  companyAllocationForm = this.createCompanyAllocationForm();
  private readonly _prefix: string = "app.campaign.form.errors.";
  private readonly _form_success: string = "app.form.success";
  private readonly campaign_not_found: string = "app.campaign.form.errors.CAMP00003";
  private readonly publish_campaign: string = "app.campaign.publish";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  errors: IFormGlobalError[] = [];
  suppliers: CompanyModel[] = [];
  governmentAllocationFertilizers: GovernmentAllocationFertilizer[] = [];
  availableFertilizerTypes: FertilizerType[] = [];
  displayColumns: string[] = ['FERTILIZER_TYPE', 'SELLING_UNIT_PRICE', 'GRANTED_QUANTITY', 'ACTION'];
  dataSource: MatTableDataSource<CompanyAllocationFertilizerFormData> = new MatTableDataSource<CompanyAllocationFertilizerFormData>([]);
  private campaignData!: CampaignModel;
  private subscription: Subscription[] = [];
  private dialog = inject(MatDialog);
  private readonly path = '/campaigns';

  constructor() {
    effect(() => {
      this.campaignData = this.campaignService.campaignSignal();
      if (this.campaignData.campaignId) {
        this.retrieveCampaignGovernmentAllocationData(this.campaignData.campaignId).then(data => {
         if (data.allocationData) {
           this.governmentAllocationFertilizers = data.allocationData;
           this.governmentAllocationFertilizers.forEach(governmentAllocationFertilizer => {
             this.availableFertilizerTypes.push(governmentAllocationFertilizer.fertilizerType);

           })
         }
        })
      }
    });
  }

  ngOnInit(): void {
    this.formGroupDirective.form.addControl('companyAllocationForm', this.companyAllocationForm);
    this.loadSuppliers().then(value => {
      this.suppliers = value;
    });
    this.subscription.push(this.companyValueChange$.subscribe());
  }

  ngOnDestroy(): void {
    this.subscription.forEach(subscription => subscription.unsubscribe());
  }


  get companyId() {
    return this.companyAllocationForm.controls.companyId;
  }

  get companyFertilizerAllocationArray() {
    return this.companyAllocationForm.controls.companyFertilizerAllocationArray as FormArray;
  }


  addAllocationFertilizerType() {
    const newAllocation: FormGroup = this.companyAllocationToFormGroup(new CompanyAllocationFertilizerFormData());
    this.companyFertilizerAllocationArray.push(newAllocation);
    this.dataSource.data = this.formArrayToModel();
  }

  removeCompanyFertilizerTYpeAllocation(index: number) {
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
      if (newValue && this.campaignData.campaignId) {
        this.companyFertilizerAllocationArray.clear();
        this.retrieveCampaignCompanyAllocationData(this.campaignData.campaignId, newValue).then(value => this.populateFertilizerAllocationArray(value));
      }
    })
  );

  private formArrayToModel(): CompanyAllocationFertilizerFormData[] {
    const data: CompanyAllocationFertilizerFormData[] = [];
    for (const model of this.companyFertilizerAllocationArray.controls as FormGroup<CompanyAllocationFormModel>[]) {
      data.push(this.companyAllocationFormToModel(model));
    }
    return data;
  }

  private companyAllocationFormToModel = (form: FormGroup<CompanyAllocationFormModel>): CompanyAllocationFertilizerFormData =>
    new CompanyAllocationFertilizerFormData(
      form.controls.fertilizerTypeId.value,
      form.controls.sellingUnitPrice.value,
    );

  private companyAllocationToFormGroup(allocation: CompanyAllocationFertilizerFormData) {
    return this.formBuilder.group<CompanyAllocationFormModel>({
      fertilizerTypeId: this.formBuilder.control(allocation.fertilizerTypeId),
      grantedQuantity: this.formBuilder.control(allocation.grantedQuantity),
      sellingUnitPrice: this.formBuilder.control({ value: allocation.sellingUnitPrice, disabled: true }),
    });

  }

  onFertilizerTypeChange($event: MatSelectChange<number>, index: number) {
    const fertilizerTypeId = $event.value;
   const governmentAllocation =  this.governmentAllocationFertilizers.find(value => value.fertilizerType.id === fertilizerTypeId);
    (this.companyFertilizerAllocationArray.at(index) as FormGroup).controls['sellingUnitPrice'].setValue(governmentAllocation?.sellingUnitPrice);
  }
  async onCancel() {
    await this.router.navigate([this.path]);
  }

  onPrevious() {
    this.stepper.previous();
  }

  async publishCampaign() {
    openConfirmationModal(this.dialog, this.publish_campaign)
      .subscribe(async (value) => {
        if (value) {
          this.errors = [];
          this.loadingService.initLoadingCount();
          try {
            this.campaignData.published = true;
            await this.campaignService.updateCampaign(this.campaignData);
            this.loadingService.decrementLoadingCount();
            this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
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
        }
      });
  }

  async saveCompanyAllocation() {
    if (this.campaignData.campaignId) {
      this.errors = [];
      this.setValidators();
      if (this.companyAllocationForm.valid) {
        this.loadingService.initLoadingCount();
        try {
          const companyAllocation = this.convertFormToModel();
          await this.campaignService.handleCompanyAllocation(companyAllocation);
          this.loadingService.decrementLoadingCount();
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);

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
    } else {
      this.errors.push(new IFormGlobalError(this.campaign_not_found));
    }
  }

  private createCompanyAllocationForm() {
    return this.formBuilder.group({
      companyId: this.formBuilder.control<number | null>(null),
      companyFertilizerAllocationArray: this.formBuilder.array([] as FormGroup<CompanyAllocationFormModel>[]),
    });
  }

  private setValidators() {
    this.companyId.setValidators(Validators.required);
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
      this.campaignData.campaignId,
      this.companyId.value,
      this.retrieveAllocationData(),
    );
  }


  private retrieveAllocationData(): CompanyAllocationFertilizerModel[] {
    const data: CompanyAllocationFertilizerModel[] = [];
    for (const formGroup of this.companyFertilizerAllocationArray.controls as FormGroup<CompanyAllocationFormModel>[]) {
      if (formGroup.controls['fertilizerTypeId'].value) {
        data.push(new CompanyAllocationFertilizerModel(
          this.createFertilizerType(formGroup.controls.fertilizerTypeId.value),
          formGroup.controls.grantedQuantity.value,
          formGroup.controls.sellingUnitPrice.value,
        ));
      }
    }
    return data
  }

  private createFertilizerType(id: number): FertilizerType | null {
    const name = this.availableFertilizerTypes.find(f => f.id === id)!.name;
    return {id, name};
  }

  private populateFertilizerAllocationArray(data: CampaignCompanyAllocationFertilizerModel) {
    data.allocationData?.forEach((allocation) => {
      this.companyFertilizerAllocationArray.push(this.companyAllocationToFormGroup(this.createCompanyAllocationFertilizerFormData(allocation)))
    });
    this.dataSource.data = this.formArrayToModel();
    if (this.dataSource.data.length === 0) {
      this.addAllocationFertilizerType();
    }
  }

  private createCompanyAllocationFertilizerFormData(allocationFertilizer: CompanyAllocationFertilizerModel): CompanyAllocationFertilizerFormData {
    return new CompanyAllocationFertilizerFormData(
      allocationFertilizer.fertilizerType?.id,
      allocationFertilizer.grantedQuantity,
      allocationFertilizer.sellingUnitPrice,
    );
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

  private async retrieveCampaignCompanyAllocationData(campaignId: number, companyId: number): Promise<CampaignCompanyAllocationFertilizerModel> {
    this.loadingService.initLoadingCount();
    try {
      const data = await this.campaignService.retrieveCampaignCompanyAllocation(campaignId, companyId);
      this.loadingService.decrementLoadingCount();
      return data;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return new CampaignCompanyAllocationFertilizerModel();
    }
  }


}

