import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {MatCard, MatCardContent, MatCardFooter, MatCardHeader, MatCardTitle} from "@angular/material/card";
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
} from "@angular/material/table";
import {MatPaginator, PageEvent} from "@angular/material/paginator";
import {MatSort, MatSortHeader, Sort} from "@angular/material/sort";
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {Router} from '@angular/router';
import {TableDatasourceModel} from '../models/tableDatasource/table-datasource.model';
import {Observable, Subscription} from 'rxjs';
import {PageResponse} from '../models/tableDatasource/page-response.model';
import {OrderEnum} from '../shared/enum/order.enum';
import {LoadingService} from '../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {LoadingContainerComponent} from "../shared/loading-container/loading-container/loading-container.component";
import {TranslateModule} from "@ngx-translate/core";
import {SddrService} from '../shared/services/sddr/sddr.service';
import {SddrModel} from '../models/sddr/sddr-model';
import {SddrColumnEnum, SddrParamsModel} from '../models/sddr/sddr-params-model';

@Component({
  selector: 'app-sddr',
  imports: [
    MatCard,
    MatCardContent,
    MatCardFooter,
    MatCardHeader,
    MatCardTitle,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderRow,
    MatHeaderRowDef,
    MatPaginator,
    MatRow,
    MatRowDef,
    MatSort,
    MatSortHeader,
    MatTable,
    MatNoDataRow,
    MatHeaderCellDef,
    LoadingContainerComponent,
    TranslateModule
  ],
  templateUrl: './sddr.component.html',
  standalone: true,
  styleUrl: './sddr.component.scss'
})
export class SddrComponent implements OnInit, AfterViewInit, OnDestroy {
  private sddrService = inject(SddrService);
  private errorHandler = inject(ErrorHandlerService)
  private loadingService = inject(LoadingService);
  private router = inject(Router);
  loadingStatus$: Observable<LoadingStatusEnum>;
  displayedColumns = ['NUMBER', 'NAME'];
  pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  showFirstLastButton = true;
  queryParams: SddrParamsModel = new SddrParamsModel();
  dataSource!: TableDatasourceModel<SddrModel>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.dataSource = new TableDatasourceModel<SddrModel>(
      this.sddrService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]) : Observable<PageResponse<SddrModel>> => {
        if (args) {
          console.log(args);
          return this.sddrService.retrieveSddr(args[0]);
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
    this.queryParams.sortColumn = sort.active as SddrColumnEnum;
    this.loadDataSource();

  }

  private loadDataSource(): void {
    this.dataSource.load([this.queryParams]);
  }


  onRowClicked(row: SddrModel) {
    this.router.navigate(['/sddrs', row.id]);
  }

}

