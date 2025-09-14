import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {Observable, pairwise, Subscription, tap} from 'rxjs';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {
  LoadingContainerComponent
} from '../../../shared/loading-container/loading-container/loading-container.component';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../../shared/form-global-errors/form-global-errors.component';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../../shared/services/errorHandler/errorHandler.service';
import {LoadingStatusEnum} from '../../../shared/enum/loadingStatus.enum';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogConfig,
  MatDialogContent,
  MatDialogRef
} from '@angular/material/dialog';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatTooltip} from '@angular/material/tooltip';
import {MatIcon, MatIconModule} from '@angular/material/icon';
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
import {TranslateModule} from '@ngx-translate/core';
import {FormControlErrorsComponent} from '../../../shared/form-control-errors/form-control-errors.component';
import {MatError, MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {MatButton, MatMiniFabButton} from '@angular/material/button';
import {CompanyPaymentMethod} from '../../../models/company/company-payment-method/company-payment-method.model';
import {PaymentMethod} from '../../../models/payment-method/payment-method.model';
import {PaymentMethodService} from '../../../shared/services/company/payment-method/payment-method.service';
import {CustomDateFnsModule} from '../../../shared/material/custom-date-fns.module';
import {MatInput, MatInputModule} from '@angular/material/input';
import {triggerValidation} from '../../../shared/utils/formUtils';

interface PaymentReferencesFormModel {
  phoneNumber: FormControl<string | null>
}

class PaymentReferencesModel {
  constructor(public phoneNumber: string | null = null,) {
  }
}

@Component({
  selector: 'app-payment-method-detail',
  imports: [
    LoadingContainerComponent,
    FormGlobalErrorsComponent,
    MatDialogContent,
    ReactiveFormsModule,
    MatCardActions,
    MatCardHeader,
    MatTooltip,
    MatCardTitle,
    MatIcon,
    MatTable,
    MatHeaderCell,
    MatCell,
    TranslateModule,
    NgxMaskDirective,
    FormControlErrorsComponent,
    MatError,
    MatHeaderRow,
    MatRow,
    MatFormField,
    MatDialogActions,
    MatCardContent,
    MatCard,
    MatOption,
    MatSelect,
    MatColumnDef,
    MatButton,
    MatRowDef,
    MatHeaderRowDef,
    MatNoDataRow,
    MatCellDef,
    MatHeaderCellDef,
    CustomDateFnsModule,
    MatCard,
    MatInput,
    MatLabel,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatCardActions,
    MatButton,
    MatMiniFabButton,
  ],
  templateUrl: './payment-method-detail.component.html',
  standalone: true,
  styleUrl: './payment-method-detail.component.scss',
  providers: [LoadingService, provideNgxMask()]

})
export class PaymentMethodDetailComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandlerService);
  private paymentMethodService = inject(PaymentMethodService);
  private loadingService = inject(LoadingService);
  form = this.createForm();
  displayColumns: string[] = ['REFERENCE', 'ACTION'];
  dataSource: MatTableDataSource<PaymentReferencesModel> = new MatTableDataSource<PaymentReferencesModel>([]);
  paymentMethods: PaymentMethod[] = [];
  private subscription: Subscription[] = [];

  errors: IFormGlobalError[] = [];
  private _prefix: string = "app.form.errors.";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();

  data = inject<CompanyPaymentMethod>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<PaymentMethodDetailComponent>>(MatDialogRef);


  ngOnInit(): void {
    this.loadPaymentMethods().then(value => {
      this.paymentMethods = value;
      this.paymentMethodId.setValue(value[0].id);
    });
    this.populateForm(this.data);
    this.subscription.push(this.paymentMethodChange$.subscribe());

  }

  ngOnDestroy(): void {
    this.subscription.forEach(subscription => subscription.unsubscribe());
  }

  get id() {
    return this.form.controls.id;
  }

  get paymentMethodId() {
    return this.form.controls.paymentMethodId;
  }

  get paymentMethod() {
    return this.form.controls.paymentMethod;
  }

  get references() {
    return this.form.controls.references as FormArray<FormGroup<PaymentReferencesFormModel>>;
  }

  getPhoneNumber(index: number) {
    return this.references.at(index).controls.phoneNumber;
  }

  addReference() {
    const newReference: FormGroup = this.referenceToFormGroup(new PaymentReferencesModel());
    this.references.push(newReference);
    this.dataSource.data = this.formArrayToModel();
  }

  paymentMethodChange$ = this.paymentMethodId.valueChanges.pipe(
    pairwise(),
    tap(([oldValue, newValue]) => {
      if (oldValue && newValue) {
        this.references.clear()
        this.addReference();
      }
    })
  );

  async onCancel() {
    this.dialogRef.close();
  }

  async save() {
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const companyPaymentMethod = this.convertFormToModel();
        if (companyPaymentMethod.id != null) {
          await this.paymentMethodService.updateCompanyPaymentMethod(companyPaymentMethod);
          this.loadingService.decrementLoadingCount();
        } else {
          await this.paymentMethodService.createCompanyPaymentMethod(companyPaymentMethod);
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

  async delete() {
    this.errors = [];
    this.loadingService.initLoadingCount();
    try {
      const companyPaymentMethod = this.convertFormToModel();
       await this.paymentMethodService.deleteCompanyPaymentMethod(companyPaymentMethod);
      this.loadingService.decrementLoadingCount();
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

  }

  private convertFormToModel() {
    return new CompanyPaymentMethod(
      this.id.value,
      this.data.companyId,
      this.paymentMethodId.value,
      this.paymentMethods.find(value => value.id === this.paymentMethodId.value)?.name,
      this.retrievePhoneNumbers(),
    );
  }

  private retrievePhoneNumbers(): string[] | null {
    const data: string[] | null = [];
    this.references.controls.forEach(control => {
      let value = control.controls.phoneNumber.value;
      if (value) {
        data.push(value)
      }
    })
    return data
  }

  private setValidators() {
    this.references.setValidators(Validators.required);
    this.references.controls.forEach((ref: FormGroup<PaymentReferencesFormModel>) => {
      ref.controls.phoneNumber.setValidators(Validators.required);
    })
    triggerValidation(this.form);
  }

  private createForm() {
    return this.formBuilder.group({
      id: this.formBuilder.control<number | null>(null),
      paymentMethodId: this.formBuilder.control<number | null>(null),
      paymentMethod: this.formBuilder.control<string | null>(null),
      references: this.formBuilder.array([] as FormGroup<PaymentReferencesFormModel>[]),
    });
  }

  private formArrayToModel(): PaymentReferencesModel[] {
    const data: PaymentReferencesModel[] = [];
    this.references.controls.forEach((ref: FormGroup<PaymentReferencesFormModel>) => {
      data.push(this.referenceFormToModel(ref));
    });
    return data;
  }

  private referenceFormToModel = (ref: FormGroup<PaymentReferencesFormModel>): PaymentReferencesModel =>
    new PaymentReferencesModel(ref.controls.phoneNumber.value);

  private referenceToFormGroup(reference: PaymentReferencesModel) {
    return this.formBuilder.group<PaymentReferencesFormModel>({
      phoneNumber: this.formBuilder.control(reference.phoneNumber),
    })
  }

  private async loadPaymentMethods() {
    this.loadingService.initLoadingCount();
    try {
      const data = await this.paymentMethodService.retrievePaymentMethods();
      this.loadingService.decrementLoadingCount();
      return data;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return [];
    }
  }


  private populateForm(companyPaymentMethod: CompanyPaymentMethod) {
    if (companyPaymentMethod.id) {
      this.id.setValue(companyPaymentMethod.id);
      this.paymentMethodId.setValue(companyPaymentMethod.paymentMethodId);
      this.paymentMethod.setValue(companyPaymentMethod.paymentMethod);
      this.form.get('paymentMethodId')?.disable();
      companyPaymentMethod.phoneNumbers?.forEach(reference => {
        this.references.push(this.referenceToFormGroup(new PaymentReferencesModel(reference)));
      });
    }
    this.dataSource.data = this.formArrayToModel();
    if (this.dataSource.data.length === 0) {
      this.addReference();
    }
  }

  removeReference(index: number) {
    this.references.removeAt(index);
    this.dataSource.data = this.formArrayToModel();
  }

}

export function openPaymentMethodDetailModal(dialog: MatDialog, data: CompanyPaymentMethod | null) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.data = data;
  config.width = '700px';
  const dialogRef = dialog.open(PaymentMethodDetailComponent, config);
  return dialogRef.afterClosed();
}

