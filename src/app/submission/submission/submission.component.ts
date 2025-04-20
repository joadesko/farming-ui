import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {CampaignModel} from '../../models/campaign/campaign.model';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {Observable, Subscription} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {MatCard, MatCardContent, MatCardFooter, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {TranslateModule} from '@ngx-translate/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {SubmissionService} from '../../shared/services/submission/submission.service';
import {DatePipe} from '@angular/common';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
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
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {TableDatasourceModel} from '../../models/tableDatasource/table-datasource.model';
import {
  SubmissionCriteriaModel,
  SubmissionModel,
  SubmissionParamsModel,
  SubmissionStatusModel
} from '../../models/submission/submission.model';
import {PageResponse} from '../../models/tableDatasource/page-response.model';
import {MatDivider} from '@angular/material/divider';
import {Router} from '@angular/router';


@Component({
  selector: 'app-submission',
  imports: [
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    FormsModule,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,
    ReactiveFormsModule,
    DatePipe,
    LoadingContainerComponent,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatRowDef,
    MatTable,
    MatCardFooter,
    MatPaginator,
    MatHeaderCellDef,
    TranslateModule,
    MatNoDataRow,
    MatDivider
  ],
  templateUrl: './submission.component.html',
  standalone: true,
  styleUrl: './submission.component.scss',
  providers: [LoadingService]
})
export class SubmissionComponent implements OnInit,AfterViewInit,  OnDestroy{
  campaigns: CampaignModel[] = [];
  submissionStatus: SubmissionStatusModel [] = [
    {code: 0, name: 'Toutes'},
    {code: 1, name: 'Accepté'},
    {code: 2, name: 'Refusé'}
  ]
  private submissionService = inject(SubmissionService);
  private loadingService = inject(LoadingService);
  private errorHandler = inject(ErrorHandlerService);
  private router = inject(Router);
  displayedColumns = ['DATE', 'PRODUCER', 'CONTACT', 'FIELD_AREA'];
  pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  showFirstLastButton = true;
  queryParams: SubmissionParamsModel = new SubmissionParamsModel();
  criteria: SubmissionCriteriaModel = new SubmissionCriteriaModel();
  dataSource!: TableDatasourceModel<SubmissionModel>;
  loadingStatus$: Observable<LoadingStatusEnum>;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  private subscriptions: Subscription[] = [];
  status = 0;
  campaignCode: number | null = null;

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.dataSource = new TableDatasourceModel<SubmissionModel>(
      this.submissionService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]) : Observable<PageResponse<SubmissionModel>> => {
        if (args) {
          return this.submissionService.retrieveSubmissions(args[0], args[1]);
        } else {
          throw new Error('Wrong number of arguments');
        }
      },
    );
    this.loadCampaigns().then(value => {
      this.campaigns = value;
      this.campaignCode = this.campaigns[0].campaignId;
      this.criteria.campaignId = this.campaigns[0].campaignId;
      this.criteria.submissionStatus = this.status;
      this.loadDataSource();
    });
  }
  ngAfterViewInit() {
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

  private async loadCampaigns() {
    this.loadingService.initLoadingCount();
    try {
      const campaignsData = await this.submissionService.retrieveCampaignForSubmissionPage();
      this.loadingService.decrementLoadingCount();
       campaignsData.sort((a, b) => {
        if (a.endedOn === null || b.endedOn === null) {
          return -1;
        }
        return new Date(a.endedOn).getTime() - new Date(a.endedOn).getTime();
      });
       return campaignsData;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return [];
    }
  }

  onStatusChange() {
    this.criteria.submissionStatus = this.status;
    this.loadDataSource();
  }

  onCampaignChange() {
    this.criteria.campaignId = this.campaignCode;
    this.loadDataSource();
  }

  onRowClicked(row: SubmissionModel) {
    this.router.navigate(['submissions', row.grantRequest.id]);
  }

  getDate(row: SubmissionModel) {
    return row.grantRequest?.date;
  }

  getProducer(row: SubmissionModel) {
    if (row.producer.middleName!= null) {
      return row.producer.firstName + ' ' + row.producer.middleName + ' '+ row.producer.lastName;
    }
    return row.producer.firstName + ' ' + row.producer.lastName;
  }
  getContact(row: SubmissionModel) {
    if (row.producer.contact != null) {
      return row.producer.contact.mainMobilePhone;
    }
    return "-";
  }
  getFieldArea(row: SubmissionModel) {
    if (row.grantRequest.requestData) {
      return row.grantRequest.requestData.fieldArea;
    }
    return "-";
  }
  private loadDataSource(): void {
    this.dataSource.load([this.queryParams, this.criteria]);
  }
}
