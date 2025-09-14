import {Component, inject, OnInit} from '@angular/core';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {TranslateModule} from '@ngx-translate/core';
import {MatFabButton} from '@angular/material/button';
import {ActivatedRoute} from '@angular/router';
import {Observable} from 'rxjs';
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
import {FormsModule} from '@angular/forms';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {SupplierCompanyModel} from '../../models/supplier-company/supplier-company.model';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {MatDialog} from '@angular/material/dialog';
import {CompanyCriteria} from '../../models/company/company-criteria.model';
import {PaymentMethodService} from '../../shared/services/company/payment-method/payment-method.service';
import {CompanyPaymentMethod} from '../../models/company/company-payment-method/company-payment-method.model';
import {openPaymentMethodDetailModal} from './payment-method-detail/payment-method-detail.component';
import {NotificationEnum} from '../../shared/enum/notification.enum';

@Component({
  selector: 'app-payment-method',
  imports: [
    MatCard,
    MatCardHeader,
    MatCardActions,
    MatTooltip,
    MatCardContent,
    MatIcon,
    MatCardTitle,
    MatTable,
    MatHeaderCell,
    MatCell,
    MatHeaderRow,
    MatRow,
    MatNoDataRow,
    MatHeaderRowDef,
    MatRowDef,
    MatHeaderCellDef,
    MatCellDef,
    MatColumnDef,
    LoadingContainerComponent,
    TranslateModule,
    FormsModule,
    MatFabButton
  ],
  templateUrl: './payment-method.component.html',
  standalone: true,
  styleUrl: './payment-method.component.scss',
  providers: [LoadingService]

})
export class PaymentMethodComponent implements OnInit {
  private paymentMethodService = inject(PaymentMethodService);
  private errorHandler = inject(ErrorHandlerService)
  private loadingService = inject(LoadingService);
  readonly displayedColumns = ['PAYMENT_METHOD', 'REFERENCES'];
  criteria: CompanyCriteria = new CompanyCriteria();
  private companyData!: SupplierCompanyModel;

  dataSource: MatTableDataSource<CompanyPaymentMethod> = new MatTableDataSource<CompanyPaymentMethod>([]);
  loadingStatus$: Observable<LoadingStatusEnum>;
  private route = inject(ActivatedRoute);
  private routeDataName = "company";
  private notificationService = inject(NotificationService);
  private dialog = inject(MatDialog);
  private _form_success: string = "app.form.success";

  private companyId: number | null = null;

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.companyData = this.route.snapshot.data[this.routeDataName];
    if (this.companyData?.company) {
      this.companyId = this.companyData.company.companyId;
      this.criteria.companyId = this.companyId;
      this.loadDataSource();
    }
  }

  formatPhoneNumbers(row: CompanyPaymentMethod) {
    return row.phoneNumbers?.join("; ");
  }

  onRowClicked(row: CompanyPaymentMethod) {
    openPaymentMethodDetailModal(this.dialog, row)
      .subscribe((value) => {
        if (value) {
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
          this.loadDataSource();
        }
      });
  }
  onAddPaymentMethod() {
    const companyPaymentMethod = new CompanyPaymentMethod();
    companyPaymentMethod.companyId = this.companyId;
    openPaymentMethodDetailModal(this.dialog, companyPaymentMethod)
      .subscribe(() => {
        this.loadDataSource();
      });
  }

  private loadDataSource(): void {
    this.loadCompanyPaymentMethods().then(value => {
      this.dataSource.data = value;
    });
  }

  private async loadCompanyPaymentMethods() {
    this.loadingService.initLoadingCount();
    try {
      this.loadingService.decrementLoadingCount();
      return await this.paymentMethodService.retrieveCompanyPaymentMethods(this.criteria);
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return [];
    }
  }
}
