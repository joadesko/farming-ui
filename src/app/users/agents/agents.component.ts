import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {UserService} from '../../shared/services/user/user.service';
import {UserModel} from '../../models/user/user.model';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardFooter,
  MatCardHeader,
  MatCardTitle
} from '@angular/material/card';
import {MatTooltip} from '@angular/material/tooltip';
import {MatMiniFabButton} from '@angular/material/button';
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
import {UserColumnEnum, UserParamsModel} from '../../models/user/userParams.model';
import {TableDatasourceModel} from '../../models/tableDatasource/table-datasource.model';
import {Observable, Subscription} from 'rxjs';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {Router} from '@angular/router';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {PageResponse} from '../../models/tableDatasource/page-response.model';
import {OrderEnum} from '../../shared/enum/order.enum';
import {DatePipe} from '@angular/common';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {TranslateModule} from '@ngx-translate/core';

@Component({
  selector: 'app-agents',
  standalone: true,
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
    TranslateModule
  ],
  templateUrl: './agents.component.html',
  styleUrl: './agents.component.scss',
  providers: [LoadingService]
})
export class AgentsComponent implements OnInit, AfterViewInit, OnDestroy {
  private userService = inject(UserService);
  private errorHandler = inject(ErrorHandlerService)
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  protected displayedColumns = ['LAST_NAME', 'FIRST_NAME', 'dateOfBirth', 'mainMobilePhone'];
  protected pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  protected showFirstLastButton = true;
  protected queryParams: UserParamsModel = new UserParamsModel();
  protected dataSource!: TableDatasourceModel<UserModel>;
  protected loadingStatus$: Observable<LoadingStatusEnum>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  protected userType = 'agents';

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
   this.dataSource = new TableDatasourceModel<UserModel>(
     this.userService,
     this.errorHandler,
     this.loadingService,
     null,
     (args: void | any[]) : Observable<PageResponse<UserModel>> => {
       if (args) {
         return this.userService.search(args[0], this.userType);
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

  onAddUser() {
    this.router.navigate([`/${this.userType}/add`]);
  }
  private loadDataSource(): void {
    this.dataSource.load([this.queryParams]);
  }


  onRowClicked(row: UserModel) {
   this.router.navigate([`${this.userType}`, row.userId]);
  }

  getNames(row: UserModel) {
    if (row.middleName!= null) {
      return row.firstName + ' ' + row.middleName;
    }
    return row.firstName;
  }
}
