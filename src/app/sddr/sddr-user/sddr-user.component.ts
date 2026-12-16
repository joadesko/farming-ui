import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {MatIconModule} from '@angular/material/icon';
import {MatTableModule} from '@angular/material/table';
import {MatPaginator, MatPaginatorModule, PageEvent} from '@angular/material/paginator';
import {MatSort, MatSortModule, Sort} from '@angular/material/sort';
import {MatDialog} from '@angular/material/dialog';
import {TranslateModule} from '@ngx-translate/core';
import {UserProfileEnum} from '../../models/enums/user-profile.enum';
import {DirectionUserColumnEnum, DirectionUserParamsModel} from '../../models/direction/direction-user-params-model';
import {TableDatasourceModel} from '../../models/tableDatasource/table-datasource.model';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {MatTooltip} from '@angular/material/tooltip';
import {Observable, Subscription} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {PageResponse} from '../../models/tableDatasource/page-response.model';
import {OrderEnum} from '../../shared/enum/order.enum';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {SddrUserService} from '../../shared/services/sddr/sddr-user.service';
import {SddrUserCriteriaModel, SddrUserModel} from '../../models/sddr/sddr-user.model';
import {SddrModel} from '../../models/sddr/sddr-model';
import {SddrUserProfileModel} from '../../models/sddr/sddr-user-profile.model';
import {openSddrUserDetailModal} from './sddr-user-detail/sddr-user-detail.component';

@Component({
  selector: 'app-sddr-user',
  imports: [FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatSelectModule, MatIconModule,
    MatTableModule, MatPaginatorModule, MatSortModule, TranslateModule, LoadingContainerComponent, MatTooltip],
  templateUrl: './sddr-user.component.html',
  styleUrl: './sddr-user.component.scss'
})
export class SddrUserComponent implements OnInit, AfterViewInit, OnDestroy {
  private internalUserService = inject(SddrUserService);
  private errorHandler = inject(ErrorHandlerService)
  private loadingService = inject(LoadingService);
  readonly displayedColumns = ['LAST_NAME', 'FIRST_NAME', 'MAIN_MOBILE_PHONE'];
  pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  showFirstLastButton = true;
  queryParams: DirectionUserParamsModel = new DirectionUserParamsModel();

  dataSource!: TableDatasourceModel<SddrUserModel>;
  loadingStatus$: Observable<LoadingStatusEnum>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  internalUserProfiles: SddrUserProfileModel[] = [
    new SddrUserProfileModel('', 'Tout'),
    new SddrUserProfileModel(UserProfileEnum.SDDR_ADMIN, 'Admin')
  ];
  profileCode = '';
  criteria: SddrUserCriteriaModel = new SddrUserCriteriaModel();
  private notificationService = inject(NotificationService);
  private dialog = inject(MatDialog);
  private _form_success: string = "app.form.success";
  private routeDataName = "sddrUserData";
  private route = inject(ActivatedRoute);
  private sddrModel!: SddrModel;

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.sddrModel = this.route.snapshot.data[this.routeDataName];
    this.criteria.sddrId = this.sddrModel.id;
    this.dataSource = new TableDatasourceModel<SddrUserModel>(
      this.internalUserService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]): Observable<PageResponse<SddrUserModel>> => {
        if (args) {
          return this.internalUserService.searchUsers(args[0], args[1]);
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
    this.queryParams.sortColumn = sort.active as DirectionUserColumnEnum;
    this.loadDataSource();
  }

  onRowClicked(row: SddrUserModel) {
    openSddrUserDetailModal(this.dialog, Object.assign(new SddrUserModel(), row, {sddrId: this.sddrModel.id}))
      .subscribe((value) => {
        if (value) {
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
          this.loadDataSource();
        }
      });
  }

  onAddSddrser() {
    const sddrUser = new SddrUserModel();
    sddrUser.sddrId = this.sddrModel.id;
    openSddrUserDetailModal(this.dialog, sddrUser)
      .subscribe(() => {
        this.loadDataSource();
      });
  }

  onProfileCodeChange() {
    this.criteria.profileCode = this.profileCode === '' ? null : this.profileCode;
    this.queryParams.pageIndex = this.paginator.pageIndex = 0;
    this.loadDataSource();
  }

  private loadDataSource(): void {
    this.dataSource.load([this.queryParams, this.criteria]);
  }
}
