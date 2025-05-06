import {Component, ElementRef, inject, OnInit, ViewChild} from '@angular/core';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {TranslateModule} from '@ngx-translate/core';
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {ActivatedRoute, Router} from '@angular/router';
import {USER_STORAGE_KEY} from '../../models/account/login.model';
import {SessionModel} from '../../models/account/session.model';
import {UserModel} from '../../models/user/user.model';
import {SubmissionModel} from '../../models/submission/submission.model';
import {SubmissionService} from '../../shared/services/submission/submission.service';
import {MatDivider} from '@angular/material/divider';
import {ClaimedFieldModel} from '../../models/submission/claimed-field.model';
import {ClaimedFertilizerModel} from '../../models/submission/claimed-fertilizer.model';
import {PaymentMethodModel} from '../../models/submission/payment-method.model';
import {MatButton} from '@angular/material/button';
import {openSubmissionRejectModal} from '../reject-reason/reject-reason.component';
import {MatDialog} from '@angular/material/dialog';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {map, Observable, of, startWith} from 'rxjs';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {MatOption} from '@angular/material/select';
import {PickupModel} from '../../models/submission/pickup.model';
import {GrantedFertilizerModel} from '../../models/submission/granted-fertilizer.model';
import {ApprovalDataModel} from '../../models/submission/approval-data.model';
import {ApproveSubmissionModel} from '../../models/submission/approve-submission.model';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {AsyncPipe} from '@angular/common';
import {NgxMaskDirective, provideNgxMask} from "ngx-mask";
import {CropModel} from '../../models/submission/crop.model';
import {FertilizerModel} from '../../models/submission/fertilizer.model';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {CdkTextareaAutosize} from '@angular/cdk/text-field';
import {triggerValidation} from '../../shared/utils/formUtils';

@Component({
  selector: 'app-submission-detail',
  imports: [
    MatCardHeader,
    MatCardTitle,
    MatCard,
    MatCardContent,
    TranslateModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInput,
    MatLabel,
    MatDivider,
    MatButton,
    MatCardActions,
    MatOption,
    MatAutocompleteModule,
    AsyncPipe,
    NgxMaskDirective,
    FormGlobalErrorsComponent,
    LoadingContainerComponent,
    CdkTextareaAutosize
  ],
  templateUrl: './submission-detail.component.html',
  standalone: true,
  styleUrl: './submission-detail.component.scss',
  providers: [LoadingService, provideNgxMask()]
})
export class SubmissionDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private formBuilder = inject(FormBuilder);
  private processedBy: string | null = null;
  private producerSubmissionData: SubmissionModel | null = null;
  private submissionService = inject(SubmissionService);
  private dialog = inject(MatDialog);
  private notificationService = inject(NotificationService);
  private loadingService = inject(LoadingService);
  private errorHandler = inject(ErrorHandlerService);
  private cropsData: CropModel[] = [];
  private fertilizersData: FertilizerModel[] = [];

  suppliers: UserModel[] = [];
  grantRequestMessage: string = "";
  rejectReason = "app.analyzeSubmission.grantRequestRejectReason";
  rejectReasonDetail: string | null = null;
  isGrantRequestAnalyzeCompleted: boolean = false;
  isGrantRequestReject: boolean = false;
  filteredSuppliers!: Observable<UserModel[]>;
  selectedSupplier: UserModel | null = null;
  @ViewChild('input') input!: ElementRef<HTMLInputElement>;

  private approveSubmissionData: ApproveSubmissionModel | null = null;
  private  _prefix: string = "app.analyzeSubmission.refuse.form.errors.";
  errors: IFormGlobalError[] = [];


  form = this.createForm();
  paymentMethodsData: PaymentMethodModel [] = [
    {id: 1, method: 'Orange Money', reference: null},
    {id: 2, method: 'WAVE', reference: null},
    {id: 3, method: 'WARI', reference: null},
    {id: 4, method: 'Autre', reference: null},
  ];
  loadingStatus$: Observable<LoadingStatusEnum>;


  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.getUserSessionData();
    this.producerSubmissionData = this.route.snapshot.data["submissionData"];
    if (this.producerSubmissionData) {
      this.cropsData = this.producerSubmissionData.crops;
      this.fertilizersData = this.producerSubmissionData.fertilizers;
      this.suppliers = this.producerSubmissionData.suppliers;
      this.populateForm(this.producerSubmissionData);
      this.filteredSuppliers = this.supplier.valueChanges.pipe(
        startWith(''),
        map(value => {
          const name = typeof value === 'string' ? value : this.getNames(value);
          return name ? this._filter(name as string) : this.suppliers.slice();
        }),
      );
    } else {
      this.router.navigate(['/']);
    }
  }

  filter(): void {
    const filterValue = this.input.nativeElement.value.toLowerCase();
    this.filteredSuppliers = of(this.suppliers).pipe(
      map(suppliers => suppliers.filter(user => this.getNames(user)?.toLowerCase().includes(filterValue))));
  }
  async onCancel() {
    await this.router.navigate(['/submissions']);
  }

  async onApproveRequest() {
    this.errors = [];
    this.setValidators();
    if (this.form.valid && this.approveSubmissionData) {
      this.approveSubmissionData.approval = this.createApprovalData();
      await this.saveSubmissionApproveData(this.approveSubmissionData);
    } else {
      this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
    }
  }

  async onRefuseRequest() {
    openSubmissionRejectModal(this.dialog)
      .subscribe(async (value) => {
        if (value) {
          if (this.approveSubmissionData) {
            this.approveSubmissionData.reason = value;
            this.approveSubmissionData.approval = null;
            await this.saveSubmissionApproveData(this.approveSubmissionData);

          }
        }
      });
  }

  isAlreadyProcessed(): boolean {
    return !!(this.producerSubmissionData && this.producerSubmissionData.grantResponse?.id);
  }
  get producerName() {
    return this.form.controls.producerName;
  }

  get producerCin() {
    return this.form.controls.producerCin;
  }

  get producerContact() {
    return this.form.controls.producerContact;
  }

  get producerAddress() {
    return this.form.controls.producerAddress;
  }

  get crops() {
    return this.form.controls["crops"] as FormArray<FormGroup>;
  }

  get fertilizers() {
    return this.form.controls["fertilizers"] as FormArray<FormGroup>;
  }

  get paymentAmount() {
    return this.form.controls.paymentAmount;
  }

  get paymentMethods() {
    return this.form.controls["paymentMethods"] as FormArray<FormGroup>;
  }

  get supplier() {
    return this.form.controls.supplier;
  }


  get supplierContact() {
    return this.form.controls.supplierContact;
  }

  get supplierAddress() {
    return this.form.controls.supplierAddress;
  }

  displayFn = (selectedUser: UserModel): string  => {
    if (selectedUser) {
      this.selectedSupplier = selectedUser;
      this.supplierContact.setValue(this.getContact(selectedUser));
      this.supplierAddress.setValue(this.getAddress(selectedUser));
      return <string>this.getNames(selectedUser);
    }
    return '';

  }

  private _filter(value: string): UserModel[] {
    const filterValue = value.toLowerCase();
    return this.suppliers.filter(option =>
      this.getNames(option)?.toLowerCase().includes(filterValue));
  }

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      this.processedBy = sessionModel.userId;
    }
  }
  private setValidators() {
    this.paymentAmount.setValidators(Validators.required);
    this.supplier.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private createForm() {
    return this.formBuilder.group({
      producerName: this.formBuilder.control<string | null>({value: null, disabled: true}),
      producerCin: this.formBuilder.control<string | null>({value: null, disabled: true}),
      producerContact: this.formBuilder.control<string | null>({value: null, disabled: true}),
      producerAddress: this.formBuilder.control<string | null>({value: null, disabled: true}),
      crops: this.formBuilder.array([] as FormGroup[]),
      fertilizers: this.formBuilder.array([] as FormGroup[]),
      paymentAmount: this.formBuilder.control<number | null>(null),
      paymentMethods: this.formBuilder.array([] as FormGroup[]),
      supplier: this.formBuilder.control<string | UserModel | null>(null),
      supplierContact: this.formBuilder.control<string | null>({value: null, disabled: true}),
      supplierAddress: this.formBuilder.control<string | null>({value: null, disabled: true}),
    });
  }

  private populateForm(data: SubmissionModel) {
    this.setProducerInfo(data.producer);
    this.setClaimedFields(data);
    this.setFertilizers(data);
    this.setPaymentMethods();
    if (data.grantResponse?.id) {
      this.isGrantRequestAnalyzeCompleted = true;
      if (data.grantResponse.approval) {
        this.grantRequestMessage = "app.analyzeSubmission.grantRequestApprovedMessage";
      } else {
        this.isGrantRequestReject = true;
        this.grantRequestMessage = "app.analyzeSubmission.grantRequestRejectMessage";
        this.rejectReasonDetail = data.grantResponse.reason;
      }
      const fertilizersData = data.grantResponse.approval?.fertilizers ?? [];
      const amount = data.grantResponse.approval?.paymentAmount ?? null;
      const paymentMethodsInfo = data.grantResponse.approval?.paymentMethods ?? [];
      const pickupInfo = data.grantResponse.approval?.pickup ?? null;
      this.fertilizers.controls.forEach(formGroup => {
        const type = formGroup.controls['fertilizerType'].value;
        const approvedFertilizer = fertilizersData.find(value => value.fertilizerType === type);
        formGroup.controls['approvedQuantity'].setValue(approvedFertilizer?.grantedQuantity);
        formGroup.controls['approvedQuantity'].disable()
      });
      this.paymentAmount.setValue(amount);
      this.paymentAmount.disable();
      this.paymentMethods.controls.forEach(formGroup => {
        const id = formGroup.controls['id'].value;
        const method = paymentMethodsInfo.find(value => value.id === id);
        formGroup.controls['reference'].setValue(method?.reference);
        formGroup.controls['reference'].disable();
      });
      const controller = this.suppliers.find(value => this.getNames(value) === pickupInfo?.name) ?? null;
      this.supplier.setValue(controller);
      this.supplier.disable();

    } else {
      this.approveSubmissionData = this.createApproveSubmissionData();
    }
  }

  private setProducerInfo(producer: UserModel) {
    this.producerCin.setValue(producer.cni)
    this.producerName.setValue(this.getNames(producer));
    this.producerContact.setValue(this.getContact(producer));
    this.producerAddress.setValue(this.getAddress(producer));
  }

  private setClaimedFields(data: SubmissionModel) {
    const cropsData = data.grantRequest.requestData?.claimedFields ?? [];
    cropsData.forEach(crop => this.crops.push(this.createClaimedFieldForm(crop)));
  }

  private setFertilizers(data: SubmissionModel) {
    const fertilizersData = data.grantRequest.requestData?.claimedFertilizers ?? [];
    fertilizersData.forEach(fertilizer => this.fertilizers.push(this.createFertilizerForm(fertilizer)));
  }

  private setPaymentMethods() {
    this.paymentMethodsData.forEach(paymentMethod => this.paymentMethods.push(this.createPaymentMethodForm(paymentMethod)));
  }

  private createClaimedFieldForm(crop: ClaimedFieldModel) {
    return this.formBuilder.group({
      cropType: this.formBuilder.control({value: crop.cropType, disabled: true}),
      cropName: this.formBuilder.control({value: this.getCropName(crop.cropType), disabled: true}),
      area: this.formBuilder.control({value: crop.area, disabled: true})
    });
  }

  private createFertilizerForm(fertilizer: ClaimedFertilizerModel) {
    return this.formBuilder.group({
      fertilizerType: [fertilizer.fertilizerType],
      fertilizerName: this.formBuilder.control({value: this.getFertilizerName(fertilizer.fertilizerType), disabled: true}),
      requestedQuantity: this.formBuilder.control({value: fertilizer.requestedQuantity, disabled: true}),
      suggestedQuantity: this.formBuilder.control({value: fertilizer.suggestedQuantity, disabled: true}),
      approvedQuantity: [fertilizer.suggestedQuantity],
    });
  }

  private createPaymentMethodForm(payment: PaymentMethodModel) {
    return this.formBuilder.group({
      id: [payment.id],
      paymentMethod: this.formBuilder.control({value: payment.method, disabled: true}),
      reference: [payment.reference],
    });
  }

  getNames(user: UserModel | null = null) {
    if (user) {
      let names = user.firstName;
      if (user.middleName != null) {
        names = names + ' ' + user.middleName + ' ' + user.lastName;
      } else {
        names = names + ' ' + user.lastName + ' ' + user.lastName;
      }
      return names;
    }
    return null;
  }
  getCropName(cropType: number) {
    const crop =  this.cropsData.find(crop => crop.type === cropType);
    if (crop) {
      return crop.name;
    }
    return cropType;
  }
  getFertilizerName(fertilizerType: number) {
    const fertilizer = this.fertilizersData.find(fertilizer => fertilizer.type === fertilizerType);
    if (fertilizer) {
      return fertilizer.name + ' (' + fertilizer.unit + ')';
    }
    return fertilizerType;
  }

  private getContact(user: UserModel) {
    if (user.contact != null) {
      return user.contact.mainMobilePhone;
    }
    return "";
  }

  private getAddress(user: UserModel) {
    if (user.address != null) {
      let addressData = user.address;
      let address = '';
      if (addressData.region != null) {
        address = addressData.region + ', ';
      }
      if (addressData.department != null) {
        address = address + addressData.department + ', ';
      }
      if (addressData.city != null) {
        address = address + addressData.city + ', ';
      }
      if (addressData.streetDistrict != null) {
        address = address + addressData.streetDistrict;
      }
      return address;
    }
    return ""
  }

  private createPickupData() {
    if (this.selectedSupplier != null) {
      return new PickupModel(this.getNames(this.selectedSupplier), this.selectedSupplier.address)
    }
    return new PickupModel()
  }

  private createPaymentMethodData() {
    const paymentsInfo: PaymentMethodModel[] = [];
    this.paymentMethods.value.forEach(value => {
      if (value.reference) {
        const methodName = this.paymentMethodsData.find(meth => meth.id === value.id)?.method ?? null;
        paymentsInfo.push(new PaymentMethodModel(value.id, methodName, value.reference));
      }
    });
    return paymentsInfo;
  }

  private createApprovedFertilizers() {
    const approveFertilizers: GrantedFertilizerModel[] = [];
    this.fertilizers.value.forEach(value => {
        approveFertilizers.push(new GrantedFertilizerModel(value.fertilizerType, value.approvedQuantity));
    });
    return approveFertilizers;
  }

  private createApprovalData() {
   return  new ApprovalDataModel(this.createApprovedFertilizers(), null, this.paymentAmount.value, this.createPaymentMethodData(), this.createPickupData());
  }

  private createApproveSubmissionData() {
    const data = new ApproveSubmissionModel();
    if (this.producerSubmissionData != null) {
      data.processedBy = this.processedBy;
      data.grantRequestId = this.producerSubmissionData.grantRequest.id;
      data.producerId = this.producerSubmissionData.producer.userId;
      data.producerFullName = this.getNames(this.producerSubmissionData.producer);
      data.producerCin = this.producerSubmissionData.producer.cni;
    }
    return data;
  }
  private async saveSubmissionApproveData(data: ApproveSubmissionModel) {
    try {
      this.loadingService.initLoadingCount();
      await this.submissionService.saveSubmissionResponse(data);
      this.loadingService.decrementLoadingCount();
      this.notificationService.sendNotification('success', NotificationEnum.SUCCESS);
      await this.router.navigate(['/submissions']);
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
}


