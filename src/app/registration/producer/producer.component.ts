import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {UserService} from '../../shared/services/user/user.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {Router} from '@angular/router';
import {UserColumnEnum, UserParamsModel} from '../../models/user/userParams.model';
import {TableDatasourceModel} from '../../models/tableDatasource/table-datasource.model';
import {UserModel} from '../../models/user/user.model';
import {Observable, Subscription} from 'rxjs';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {MatSort, MatSortHeader, Sort} from '@angular/material/sort';
import {PageResponse} from '../../models/tableDatasource/page-response.model';
import {OrderEnum} from '../../shared/enum/order.enum';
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
import {DatePipe} from '@angular/common';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {TranslateModule} from '@ngx-translate/core';
import {ProducerModel} from '../../models/producer/producer.model';

@Component({
  selector: 'app-producer',
  imports: [
    MatCard,
    MatCardContent,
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
    MatCardHeader,
    MatCardTitle,
    LoadingContainerComponent,
    TranslateModule,
  ],
  templateUrl: './producer.component.html',
  standalone: true,
  styleUrl: './producer.component.scss',
  providers: [LoadingService]
})
export class ProducerComponent implements OnInit, AfterViewInit, OnDestroy {
  private userService = inject(UserService);
  private errorHandler = inject(ErrorHandlerService);
  private loadingService = inject(LoadingService);
  private router = inject(Router);
  displayedColumns = ['LAST_NAME', 'FIRST_NAME', 'dateOfBirth', 'mainMobilePhone', 'numberOfFields', 'numberOfVerifiedFields'];
  pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  showFirstLastButton = true;
  queryParams: UserParamsModel = new UserParamsModel();
  dataSource!: TableDatasourceModel<ProducerModel>;
  loadingStatus$: Observable<LoadingStatusEnum>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.dataSource = new TableDatasourceModel<ProducerModel>(
      this.userService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]): Observable<PageResponse<ProducerModel>> => {
        if (args) {
          return this.userService.getProducers(args[0]);
        } else {
          throw new Error('Wrong number of arguments');
        }
      },
    );
    this.loadDataSource();
  }

  ngAfterViewInit() {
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
    this.queryParams.sortColumn = sort.active as UserColumnEnum;
    this.loadDataSource();

  }

  getProducerNames(row: ProducerModel) {
    if (row.middleName!= null) {
      return row.firstName + ' ' + row.middleName;
    }
    return row.firstName;
  }

  getNumberOfFields(row: ProducerModel) {
    return row.fields ? row.fields.length : 0;
  }
  getNumberOfVerifiedFields(row: ProducerModel) {
    return row.fields ? row.fields.filter(value => value.verified).length : 0;
  }
  private loadDataSource(): void {
    this.dataSource.load([this.queryParams]);
  }

}
