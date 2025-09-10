import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {LoadingContainerComponent} from '../shared/loading-container/loading-container/loading-container.component';
import {MatCard, MatCardContent, MatCardFooter, MatCardHeader, MatCardTitle} from '@angular/material/card';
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
import {MatFabButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {MatSort, MatSortHeader, Sort} from '@angular/material/sort';
import {MatTooltip} from '@angular/material/tooltip';
import {TranslatePipe} from '@ngx-translate/core';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {LoadingService} from '../shared/services/loading/loading.service';
import {TableDatasourceModel} from '../models/tableDatasource/table-datasource.model';
import {Observable, Subscription} from 'rxjs';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {NotificationService} from '../shared/services/notification/notification.service';
import {MatDialog} from '@angular/material/dialog';
import {PageResponse} from '../models/tableDatasource/page-response.model';
import {OrderEnum} from '../shared/enum/order.enum';
import {NotificationEnum} from '../shared/enum/notification.enum';
import {InternalUserColumnEnum, InternalUserParamsModel} from '../models/internal-user/internal-user-params-model';
import {InternalUserCriteriaModel, InternalUserModel} from '../models/internal-user/internal-user.model';
import {openInternalUserDetailModal} from './internal-user-detail/internal-user-detail.component';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {InternalUserProfileModel} from '../models/internal-user/internal-user-profile.model';
import {InternalProfileEnum} from '../models/enums/internal-profile.enum';
import {FormsModule} from '@angular/forms';
import {InternalUserService} from '../shared/services/internal-user/internal-user.service';

@Component({
  selector: 'app-internal-user',
  imports: [
    LoadingContainerComponent,
    MatCard,
    MatCardContent,
    MatCardFooter,
    MatCardHeader,
    MatCardTitle,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatFabButton,
    MatHeaderCell,
    MatHeaderRow,
    MatHeaderRowDef,
    MatIcon,
    MatPaginator,
    MatRow,
    MatRowDef,
    MatSort,
    MatSortHeader,
    MatTable,
    MatTooltip,
    TranslatePipe,
    MatHeaderCellDef,
    MatNoDataRow,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,
    FormsModule
  ],
  templateUrl: './internal-user.component.html',
  standalone: true,
  styleUrl: './internal-user.component.scss',
  providers: [LoadingService]
})
export class InternalUserComponent implements OnInit, AfterViewInit, OnDestroy {
  private internalUserService = inject(InternalUserService);
  private errorHandler = inject(ErrorHandlerService)
  private loadingService = inject(LoadingService);
  readonly displayedColumns = ['LAST_NAME', 'FIRST_NAME', 'MAIN_MOBILE_PHONE'];
  pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  showFirstLastButton = true;
  queryParams: InternalUserParamsModel = new InternalUserParamsModel();

  dataSource!: TableDatasourceModel<InternalUserModel>;
  loadingStatus$: Observable<LoadingStatusEnum>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  internalUserProfiles: InternalUserProfileModel[] = [
    new InternalUserProfileModel('', 'Tout'),
    new InternalUserProfileModel(InternalProfileEnum.INTERNAL_ADMIN, 'Admin'),
    new InternalUserProfileModel(InternalProfileEnum.INTERNAL, 'Interne'),
  ];
  profileCode = '';
  criteria: InternalUserCriteriaModel = new InternalUserCriteriaModel();
  private notificationService = inject(NotificationService);
  private dialog = inject(MatDialog);
  private _form_success: string = "app.form.success";

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.dataSource = new TableDatasourceModel<InternalUserModel>(
      this.internalUserService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]): Observable<PageResponse<InternalUserModel>> => {
        if (args) {
          return this.internalUserService.search(args[0], args[1]);
        } else {
          throw new Error('Wrong number of arguments');
        }
      },
    );
    this.criteria.profileCode = null;
    this.loadDataSource();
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
    this.queryParams.sortColumn = sort.active as InternalUserColumnEnum;
    this.loadDataSource();
  }

  onRowClicked(row: InternalUserModel) {
    openInternalUserDetailModal(this.dialog, row)
      .subscribe((value) => {
        if (value) {
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
          this.loadDataSource();
        }
      });
  }

  onAddInternalUser() {
    const internalUser = new InternalUserModel();
    openInternalUserDetailModal(this.dialog, internalUser)
      .subscribe(() => {
        this.loadDataSource();
      });
  }

  onProfileCodeChange() {
    this.criteria.profileCode = this.profileCode === '' ? null : this.profileCode;
    this.loadDataSource();
  }

  private loadDataSource(): void {
    this.dataSource.load([this.queryParams, this.criteria]);
  }
}

