import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardFooter,
  MatCardHeader,
  MatCardTitle
} from '@angular/material/card';
import {MatTooltip} from '@angular/material/tooltip';
import {MatFabButton, MatMiniFabButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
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
  MatTable
} from '@angular/material/table';
import {MatSort, MatSortHeader, Sort} from '@angular/material/sort';
import {Observable, Subscription} from 'rxjs';
import {ActivatedRoute} from '@angular/router';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {DatePipe} from '@angular/common';
import {TranslateModule} from '@ngx-translate/core';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {FormsModule} from '@angular/forms';
import {CompanyServicePointModel} from '../../models/company/service-point/company-service-point.model';
import {SupplierCompanyModel} from '../../models/supplier-company/supplier-company.model';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {MatDialog} from '@angular/material/dialog';
import {openServicePointModal} from '../service-point/service-point-detail/service-point-detail.component';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {SupplierService} from '../../shared/services/company/supplier/supplier.service';
import {
  CompanySupplierCriteriaModel,
  CompanySupplierParamsModel,
  SupplierColumnEnum
} from '../../models/company/supplier/company-supplier-param.model';
import {TableDatasourceModel} from '../../models/tableDatasource/table-datasource.model';
import {PageResponse} from '../../models/tableDatasource/page-response.model';
import {OrderEnum} from '../../shared/enum/order.enum';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {CompanyUserModel} from '../../models/company/supplier/company-user.model';
import {openSupplierDetailModal} from './supplier-detail/supplier-detail.component';

@Component({
  selector: 'app-agents',
  imports: [
    MatCard,
    MatCardHeader,
    MatCardActions,
    MatTooltip,
    MatMiniFabButton,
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
    MatSort,
    MatCardFooter,
    MatPaginator,
    DatePipe,
    MatSortHeader,
    LoadingContainerComponent,
    TranslateModule,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,
    FormsModule,
    MatFabButton
  ],
  templateUrl: './supplier.component.html',
  standalone: true,
  styleUrl: './supplier.component.scss',
  providers: [LoadingService]
})
export class SupplierComponent implements OnInit, AfterViewInit, OnDestroy {
private supplierService = inject(SupplierService);
private errorHandler = inject(ErrorHandlerService)
private loadingService = inject(LoadingService);
readonly displayedColumns = ['LAST_NAME', 'FIRST_NAME', 'MOBILE_PHONE'];
  pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  showFirstLastButton = true;
  queryParams: CompanySupplierParamsModel = new CompanySupplierParamsModel();
  criteria: CompanySupplierCriteriaModel = new CompanySupplierCriteriaModel();

  dataSource!: TableDatasourceModel<CompanyUserModel>;
  loadingStatus$: Observable<LoadingStatusEnum>;
private subscriptions: Subscription[] = [];
@ViewChild(MatPaginator) paginator!: MatPaginator;
@ViewChild(MatSort) sort!: MatSort;
private companyData!: SupplierCompanyModel;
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
    this.dataSource = new TableDatasourceModel<CompanyUserModel>(
      this.supplierService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]): Observable<PageResponse<CompanyUserModel>> => {
        if (args) {
          return this.supplierService.search(args[0], args[1]);
        } else {
          throw new Error('Wrong number of arguments');
        }
      },
    );
    this.loadDataSource();
  }

}

  ngAfterViewInit(): void {
    this.subscriptions.push(this.sort.sortChange.subscribe(
      (): number => (this.queryParams.pageIndex = this.paginator.pageIndex = 0)
    ));
    this.subscriptions.push(
      this.paginator.page.subscribe((value: PageEvent): void => {
        this.queryParams.pageSize = value.pageSize;
        this.queryParams.pageIndex = value.pageIndex;
        this.loadDataSource();
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(subscription => subscription.unsubscribe());
  }

  sortChangeEvent(sort: Sort): void {
    if (!sort.active || sort.direction === '') {
    return;
  }
  this.queryParams.order = sort.direction === 'asc' ? OrderEnum.ASC : OrderEnum.DESC;
  this.queryParams.sortColumn = sort.active as SupplierColumnEnum;
  this.loadDataSource();
}
  onRowClicked(row: CompanyUserModel) {
    openSupplierDetailModal(this.dialog, row)
      .subscribe((value) => {
        if (value) {
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
          this.loadDataSource();
        }
      });
  }
  onAddSupplier() {
    const companyUserModel = new CompanyUserModel();
    companyUserModel.companyId = this.companyId;
    openSupplierDetailModal(this.dialog, companyUserModel)
      .subscribe(() => {
        this.loadDataSource();
      });
  }
private loadDataSource(): void {
    this.dataSource.load([this.queryParams, this.criteria]);
  }
}

