import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {UserModel} from '../models/user/user.model';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardFooter,
  MatCardHeader,
  MatCardTitle
} from '@angular/material/card';
import {MatTooltip} from '@angular/material/tooltip';
import {MatFabButton, MatMiniFabButton} from '@angular/material/button';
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
import {AgentColumnEnum, AgentParamsModel} from '../models/agent/agent-params-model';
import {TableDatasourceModel} from '../models/tableDatasource/table-datasource.model';
import {Observable, Subscription} from 'rxjs';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {Router} from '@angular/router';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {PageResponse} from '../models/tableDatasource/page-response.model';
import {OrderEnum} from '../shared/enum/order.enum';
import {DatePipe} from '@angular/common';
import {LoadingService} from '../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {LoadingContainerComponent} from '../shared/loading-container/loading-container/loading-container.component';
import {TranslateModule} from '@ngx-translate/core';
import {AgentService} from '../shared/services/agent/agent.service';
import {AgentModel} from '../models/agent/agent.model';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {AgentTypeModel} from '../models/agent/agent-type.model';
import {FormsModule} from '@angular/forms';
import {AgentCriteriaModel} from '../models/agent/agent-page.model';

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
    TranslateModule,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,
    FormsModule,
    MatFabButton
  ],
  templateUrl: './agents.component.html',
  styleUrl: './agents.component.scss',
  providers: [LoadingService]
})
export class AgentsComponent implements OnInit, AfterViewInit, OnDestroy {
  private agentService = inject(AgentService);
  private errorHandler = inject(ErrorHandlerService)
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  protected displayedColumns = ['LAST_NAME', 'FIRST_NAME', 'MOBILE_PHONE', 'AGENT_TYPE'];
  protected pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  protected showFirstLastButton = true;
  protected queryParams: AgentParamsModel = new AgentParamsModel();
  protected dataSource!: TableDatasourceModel<AgentModel>;
  protected loadingStatus$: Observable<LoadingStatusEnum>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  agentTypes: AgentTypeModel[] = [new AgentTypeModel(-1, 'Tout')];
  agentTypeId = -1;
  criteria: AgentCriteriaModel = new AgentCriteriaModel();


  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.dataSource = new TableDatasourceModel<AgentModel>(
      this.agentService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]): Observable<PageResponse<AgentModel>> => {
        if (args) {
          return this.agentService.search(args[0], args[1]);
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

  onRowClicked(row: UserModel) {
    this.router.navigate(['agents', row.userId]);
  }

  onAgentTypeChange() {
    this.criteria.agentTypeId = this.agentTypeId;
    this.loadDataSource();
  }

  onAddAgent() {
    this.router.navigate([`/agents/add`]);
  }

  private async loadAgentTypes() {
    this.loadingService.initLoadingCount();
    try {
      return await this.agentService.retrieveAgentTypes();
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
