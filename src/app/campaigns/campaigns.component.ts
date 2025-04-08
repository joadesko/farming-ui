import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {DatePipe} from "@angular/common";
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardFooter,
  MatCardHeader,
  MatCardTitle
} from "@angular/material/card";
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell, MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef, MatNoDataRow,
  MatRow,
  MatRowDef,
  MatTable
} from "@angular/material/table";
import {MatIcon} from "@angular/material/icon";
import {MatMiniFabButton} from "@angular/material/button";
import {MatPaginator, PageEvent} from "@angular/material/paginator";
import {MatSort, MatSortHeader, Sort} from "@angular/material/sort";
import {MatTooltip} from "@angular/material/tooltip";
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {Router} from '@angular/router';
import {TableDatasourceModel} from '../models/tableDatasource/table-datasource.model';
import {Observable, Subscription} from 'rxjs';
import {PageResponse} from '../models/tableDatasource/page-response.model';
import {OrderEnum} from '../shared/enum/order.enum';
import {CampaignColumnEnum, CampaignParamsModel} from '../models/campaign/campaignParams.model';
import {CampaignModel} from '../models/campaign/campaign.model';
import {CampaignService} from '../shared/services/campaign/campaign.service';
import {LoadingService} from '../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {LoadingContainerComponent} from "../shared/loading-container/loading-container/loading-container.component";
import {TranslateModule} from "@ngx-translate/core";

@Component({
  selector: 'app-campaigns',
    imports: [
        DatePipe,
        MatCard,
        MatCardActions,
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
        MatIcon,
        MatMiniFabButton,
        MatPaginator,
        MatRow,
        MatRowDef,
        MatSort,
        MatSortHeader,
        MatTable,
        MatTooltip,
        MatNoDataRow,
        MatHeaderCellDef,
        LoadingContainerComponent,
        TranslateModule
    ],
  providers: [LoadingService],
  templateUrl: './campaigns.component.html',
  standalone: true,
  styleUrl: './campaigns.component.scss'
})
export class CampaignsComponent implements OnInit, AfterViewInit, OnDestroy {
  private campaignService = inject(CampaignService);
  private errorHandler = inject(ErrorHandlerService)
  private loadingService = inject(LoadingService);
  private router = inject(Router);
  loadingStatus$: Observable<LoadingStatusEnum>;
  displayedColumns = ['NAME', 'START_DATE', 'END_DATE'];
  pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  showFirstLastButton = true;
  queryParams: CampaignParamsModel = new CampaignParamsModel();
  dataSource!: TableDatasourceModel<CampaignModel>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.dataSource = new TableDatasourceModel<CampaignModel>(
      this.campaignService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]) : Observable<PageResponse<CampaignModel>> => {
        if (args) {
          return this.campaignService.retrieveCampaigns(args[0]);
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
    this.queryParams.sortColumn = sort.active as CampaignColumnEnum;
    this.loadDataSource();

  }

  onAddCampaign() {
    this.router.navigate(['/campaigns/add']);
  }
  private loadDataSource(): void {
    this.dataSource.load([this.queryParams]);
  }


  onRowClicked(row: CampaignModel) {
    this.router.navigate(['/campaigns', row.campaignId]);

  }
}
