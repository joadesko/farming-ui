import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {UserService} from '../../../shared/services/user/user.service';
import {ErrorHandlerService} from '../../../shared/services/errorHandler/errorHandler.service';
import {Router} from '@angular/router';
import {UserColumnEnum, UserParamsModel} from '../../../models/user/userParams.model';
import {TableDatasourceModel} from '../../../models/tableDatasource/table-datasource.model';
import {UserModel} from '../../../models/user/user.model';
import {Observable, Subscription} from 'rxjs';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {MatSort, MatSortHeader, Sort} from '@angular/material/sort';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {OrderEnum} from '../../../shared/enum/order.enum';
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
  MatCell, MatCellDef, MatColumnDef,
  MatHeaderCell, MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatNoDataRow,
  MatRow, MatRowDef,
  MatTable
} from '@angular/material/table';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'app-controller',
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
    MatSortHeader
  ],
  templateUrl: './controller.component.html',
  standalone: true,
  styleUrl: './controller.component.scss'
})
export class ControllerComponent implements OnInit, AfterViewInit, OnDestroy {
  private userService = inject(UserService);
  private errorHandler = inject(ErrorHandlerService)
  private router = inject(Router);
  displayedColumns = ['LAST_NAME', 'FIRST_NAME', 'dateOfBirth', 'mainMobilePhone'];
  pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  showFirstLastButton = true;
  queryParams: UserParamsModel = new UserParamsModel();
  dataSource!: TableDatasourceModel<UserModel>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {

  }

  ngOnInit(): void {
    this.dataSource = new TableDatasourceModel<UserModel>(
      this.userService,
      this.errorHandler,
      null,
      (args: void | any[]) : Observable<PageResponse<UserModel>> => {
        if (args) {
          return this.userService.getControllers(args[0]);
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

  onAddController() {
    this.router.navigate(['/controllers/add']);
  }
  private loadDataSource(): void {
    this.dataSource.load([this.queryParams]);
  }


  onRowClicked(row: UserModel) {
    this.router.navigate(['/controllers', row.userId]);

  }
}

