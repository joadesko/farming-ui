import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatPaginator, MatPaginatorModule, PageEvent} from '@angular/material/paginator';
import {MatSort, MatSortModule, Sort} from '@angular/material/sort';
import {MatTableModule} from '@angular/material/table';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {provideNgxMask} from 'ngx-mask';
import {TranslateModule} from '@ngx-translate/core';
import {Observable, Subscription} from 'rxjs';
import {AgentColumnEnum, AgentParamsModel} from '../../models/agent/agent-params-model';
import {AgentTypeModel} from '../../models/agent/agent-type.model';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {DirectionAgentService} from '../../shared/services/direction/direction-agent.service';
import {AgentService} from '../../shared/services/agent/agent.service';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {TableDatasourceModel} from '../../models/tableDatasource/table-datasource.model';
import {AgentModel} from '../../models/agent/agent.model';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {PageResponse} from '../../models/tableDatasource/page-response.model';
import {OrderEnum} from '../../shared/enum/order.enum';
import {DirectionAgentModel} from '../../models/direction/direction-agent.model';
import {
  openDirectionAgentDetailModal
} from '../../direction/direction-agent/direction-agent-detail/direction-agent-detail.component';
import {SddrModel} from '../../models/sddr/sddr-model';
import {SddrAgentCriteriaModel} from '../../models/sddr/sddr-agent-page.model';
import {SddrAgentModel} from '../../models/sddr/sddr-agent.model';
import {openSddrAgentDetailModal} from './sddr-agent-detail/sddr-agent-detail.component';
import {SddrAgentService} from '../../shared/services/sddr/sddr-agent.service';

@Component({
  selector: 'app-sddr-agents',
  imports: [MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatPaginatorModule, MatSortModule, MatTableModule, MatIconModule, MatTooltipModule,
    MatDialogModule, TranslateModule, FormsModule, ReactiveFormsModule, LoadingContainerComponent],
  templateUrl: './sddr-agents.component.html',
  styleUrl: './sddr-agents.component.scss',
  providers: [provideNgxMask()]
})
export class SddrAgentsComponent implements OnInit, AfterViewInit, OnDestroy {
  private sddrAgentService = inject(SddrAgentService);
  private agentService = inject(AgentService);
  errorHandler = inject(ErrorHandlerService)
  private loadingService = inject(LoadingService);
  readonly displayedColumns = ['LAST_NAME', 'FIRST_NAME', 'MOBILE_PHONE'];
  pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  showFirstLastButton = true;
  queryParams: AgentParamsModel = new AgentParamsModel();
  dataSource!: TableDatasourceModel<AgentModel>;
  loadingStatus$: Observable<LoadingStatusEnum>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  agentTypes: AgentTypeModel[] = [new AgentTypeModel(-1, 'Tout')];
  agentTypeId = -1;
  criteria: SddrAgentCriteriaModel = new SddrAgentCriteriaModel();
  private notificationService = inject(NotificationService);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private sddrModel!: SddrModel;
  private routeDataName = "sddrUserData";
  private _form_success: string = "app.form.success";


  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.sddrModel = this.route.snapshot.data[this.routeDataName];
    this.criteria.sddrId = this.sddrModel.id;
    this.dataSource = new TableDatasourceModel<AgentModel>(
      this.sddrAgentService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]): Observable<PageResponse<AgentModel>> => {
        if (args) {
          return this.sddrAgentService.search(args[0], args[1]);
        } else {
          throw new Error('Wrong number of arguments');
        }
      },
    );
    this.loadAgentTypes().then(value => {
      this.agentTypes.push(...value);
      this.criteria.agentTypeId = this.agentTypeId === -1 ? null : this.agentTypeId;
      this.loadDataSource();
    });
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
    this.queryParams.sortColumn = sort.active as AgentColumnEnum;
    this.loadDataSource();
  }

  onRowClicked(row: DirectionAgentModel) {
    openSddrAgentDetailModal(this.dialog, Object.assign(new SddrAgentModel(), row, {sddrId: this.sddrModel.id}))
      .subscribe((value) => {
        if (value) {
          this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
          this.loadDataSource();
        }
      });  }

  onAgentTypeChange() {
    this.criteria.agentTypeId = this.agentTypeId === -1 ? null : this.agentTypeId;
    this.queryParams.pageIndex = this.paginator.pageIndex = 0;
    this.loadDataSource();
  }

  onAddAgent() {
    const sddrAgent = new SddrAgentModel();
    sddrAgent.sddrId = this.sddrModel.id;
    openSddrAgentDetailModal(this.dialog, sddrAgent)
      .subscribe(() => {
        this.loadDataSource();
      });
  }

  private async loadAgentTypes() {
    this.loadingService.initLoadingCount();
    try {
      const types = await this.agentService.retrieveAgentTypes();
      this.loadingService.decrementLoadingCount();
      return types;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return [];
    }
  }

  private loadDataSource(): void {
    this.dataSource.load([this.queryParams, this.criteria]);
  }


}
