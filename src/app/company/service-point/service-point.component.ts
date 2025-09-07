import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardFooter,
  MatCardHeader,
  MatCardTitle
} from '@angular/material/card';
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {TranslateModule} from '@ngx-translate/core';
import {MatFabButton, MatMiniFabButton} from '@angular/material/button';
import {ActivatedRoute} from '@angular/router';
import {Observable, Subscription} from 'rxjs';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {MatSort, MatSortHeader, Sort} from '@angular/material/sort';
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
import {DatePipe} from '@angular/common';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {FormsModule} from '@angular/forms';
import {ServicePointService} from '../../shared/services/company/service-point/service-point.service';
import {
  ServicePointColumnEnum,
  ServicePointCriteriaModel,
  ServicePointParamsModel
} from '../../models/company/service-point/company-service-point-params.model';
import {
  CompanyServicePointModel,
  ServicePointAddress
} from '../../models/company/service-point/company-service-point.model';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {TableDatasourceModel} from '../../models/tableDatasource/table-datasource.model';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {PageResponse} from '../../models/tableDatasource/page-response.model';
import {OrderEnum} from '../../shared/enum/order.enum';
import {SupplierCompanyModel} from '../../models/supplier-company/supplier-company.model';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {openServicePointModal} from './service-point-detail/service-point-detail.component';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {MatDialog} from '@angular/material/dialog';

@Component({
  selector: 'app-service-point',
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
  templateUrl: './service-point.component.html',
  standalone: true,
  styleUrl: './service-point.component.scss',
  providers: [LoadingService]
})
export class ServicePointComponent implements OnInit, AfterViewInit, OnDestroy {
private servicePointService = inject(ServicePointService);
private errorHandler = inject(ErrorHandlerService)
private loadingService = inject(LoadingService);
readonly displayedColumns = ['NAME', 'ADDRESS', 'LOCALIZATION'];
pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
showFirstLastButton = true;
queryParams: ServicePointParamsModel = new ServicePointParamsModel();
criteria: ServicePointCriteriaModel = new ServicePointCriteriaModel();

dataSource!: TableDatasourceModel<CompanyServicePointModel>;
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
      this.dataSource = new TableDatasourceModel<CompanyServicePointModel>(
        this.servicePointService,
        this.errorHandler,
        this.loadingService,
        null,
        (args: void | any[]): Observable<PageResponse<CompanyServicePointModel>> => {
          if (args) {
            return this.servicePointService.search(args[0], args[1]);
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
  this.queryParams.sortColumn = sort.active as ServicePointColumnEnum;
  this.loadDataSource();
  }

  formatAddress(address: ServicePointAddress): string  {
   let fullAddress : string = '';
   if (address) {
      fullAddress = [
       address.region,
       address.department,
       address.municipality,
       address.district
     ].filter(Boolean).join(", ");
     if (address.otherAddress) {
       fullAddress = fullAddress.concat(` (${address?.otherAddress}) `);
     }
   }
    return fullAddress;
  }

  formatLocalization(address: ServicePointAddress): string {
   let localization = '';
   if (address) {
     if (address.lat && address.lon) {
       localization = `(${address.lat}, ${address.lon})`;
     }
   }
   return localization;
  }


  onRowClicked(row: CompanyServicePointModel) {
    openServicePointModal(this.dialog, row)
      .subscribe((value) => {
        if (value) {
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
          this.loadDataSource();
        }
      });
  }
  onAddServicePoint() {
    const companyServicePointModel = new CompanyServicePointModel();
    companyServicePointModel.companyId = this.companyId;
    openServicePointModal(this.dialog, companyServicePointModel)
      .subscribe(() => {
        this.loadDataSource();
      });
  }
  private loadDataSource(): void {
    this.dataSource.load([this.queryParams, this.criteria]);
  }
}
