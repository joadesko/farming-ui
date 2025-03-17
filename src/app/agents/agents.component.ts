import {
  AfterViewInit,
  Component,
  computed,
  ErrorHandler,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild
} from '@angular/core';
import {UserService} from '../shared/services/user/user.service';
import {UserModel} from '../models/user/user.model';
import {MessagesService} from '../messages/messages.service';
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
import {MatSort, MatSortHeader, Sort} from '@angular/material/sort';
import {UserColumnEnum, UserParamsModel} from '../models/user/userParams.model';
import {TableDatasourceModel} from '../models/tableDatasource/table-datasource.model';
import {map, Observable, Subscription} from 'rxjs';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {Router} from '@angular/router';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {PageResponse} from '../models/tableDatasource/page-response.model';
import {OrderEnum} from '../shared/enum/order.enum';
import {DatePipe} from '@angular/common';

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
    MatSortHeader
  ],
  templateUrl: './agents.component.html',
  styleUrl: './agents.component.scss'
})
export class AgentsComponent implements OnInit, AfterViewInit, OnDestroy {
  private userService = inject(UserService);
  private errorHandler = inject(ErrorHandlerService)
  private router = inject(Router);
  private messageService = inject(MessagesService);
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
         return this.userService.search(args[0]);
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

  onAddAgent() {
    this.router.navigate(['/agents/add']);
  }
  private loadDataSource(): void {
    this.dataSource.load([this.queryParams]);
  }


  onRowClicked(row: UserModel) {
   const agentId = row.userId;
   this.router.navigate(['/agents', agentId]);

  }
}
