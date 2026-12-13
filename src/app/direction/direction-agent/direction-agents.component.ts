import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {MatCard, MatCardContent, MatCardFooter, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatTooltip} from '@angular/material/tooltip';
import {MatFabButton} from '@angular/material/button';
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
import {AgentColumnEnum, AgentParamsModel} from '../../models/agent/agent-params-model';
import {TableDatasourceModel} from '../../models/tableDatasource/table-datasource.model';
import {Observable, Subscription} from 'rxjs';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {ActivatedRoute} from '@angular/router';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {PageResponse} from '../../models/tableDatasource/page-response.model';
import {OrderEnum} from '../../shared/enum/order.enum';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {TranslateModule} from '@ngx-translate/core';
import {AgentService} from '../../shared/services/agent/agent.service';
import {AgentModel} from '../../models/agent/agent.model';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {AgentTypeModel} from '../../models/agent/agent-type.model';
import {FormsModule} from '@angular/forms';
import {openDirectionAgentDetailModal} from './direction-agent-detail/direction-agent-detail.component';
import {DirectionAgentModel} from '../../models/direction/direction-agent.model';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {MatDialog} from '@angular/material/dialog';
import {DirectionModel} from '../../models/direction/direction.model';
import {DirectionAgentCriteriaModel} from '../../models/direction/direction-agent-page.model';
import {DirectionAgentService} from '../../shared/services/direction/direction-agent.service';
import {NotificationEnum} from '../../shared/enum/notification.enum';

@Component({
  selector: 'app-direction-agent',
  standalone: true,
  imports: [
    MatCard,
    MatCardHeader,
    MatTooltip,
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
    MatSortHeader,
    LoadingContainerComponent,
    TranslateModule,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,
    FormsModule,
    MatFabButton
  ],
  templateUrl: './direction-agents.component.html',
  styleUrl: './direction-agents.component.scss'
})
export class DirectionAgentsComponent implements OnInit, AfterViewInit, OnDestroy {
  private directionAgentService = inject(DirectionAgentService);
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
  criteria: DirectionAgentCriteriaModel = new DirectionAgentCriteriaModel();
  private notificationService = inject(NotificationService);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private directionModel!: DirectionModel;
  private routeDataName = "directionData";
  private _form_success: string = "app.form.success";


  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.directionModel = this.route.snapshot.data[this.routeDataName];
    this.criteria.directionId = this.directionModel.id;
    this.dataSource = new TableDatasourceModel<AgentModel>(
      this.directionAgentService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]): Observable<PageResponse<AgentModel>> => {
        if (args) {
          return this.directionAgentService.search(args[0], args[1]);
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
    openDirectionAgentDetailModal(this.dialog, Object.assign(new DirectionAgentModel(), row, {directionId: this.directionModel.id}))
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
    const directionAgent = new DirectionAgentModel();
    directionAgent.directionId = this.directionModel.id;
    openDirectionAgentDetailModal(this.dialog, directionAgent)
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
