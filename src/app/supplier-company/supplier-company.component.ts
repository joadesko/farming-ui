import {AfterViewInit, Component, inject, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardFooter,
  MatCardHeader,
  MatCardTitle
} from '@angular/material/card';
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {TranslateModule} from '@ngx-translate/core';
import {MatButton, MatFabButton} from '@angular/material/button';
import {Router} from '@angular/router';
import {TableDatasourceModel} from '../models/tableDatasource/table-datasource.model';
import {Observable, Subscription} from 'rxjs';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {MatSort, MatSortHeader, Sort} from '@angular/material/sort';
import {PageResponse} from '../models/tableDatasource/page-response.model';
import {
  SupplierCompanyColumnEnum,
  SupplierCompanyCriteriaModel,
  SupplierCompanyParamsModel
} from '../models/supplier-company/supplier-company-params.model';
import {SupplierCompanyService} from '../shared/services/supplier-company/supplier-company.service';
import {OrderEnum} from '../shared/enum/order.enum';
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
import {LoadingContainerComponent} from '../shared/loading-container/loading-container/loading-container.component';
import {LoadingService} from '../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {FormBuilder, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {FormControlErrorsComponent} from '../shared/form-control-errors/form-control-errors.component';
import {MatFormField, MatInput, MatInputModule, MatLabel} from '@angular/material/input';
import {FormGlobalErrorsComponent, IFormGlobalError} from '../shared/form-global-errors/form-global-errors.component';
import {MatDivider} from '@angular/material/divider';
import {CompanyModel} from '../models/company/company.model';
import {triggerValidation} from '../shared/utils/formUtils';


@Component({
  selector: 'supplier-company',
  imports: [
    MatCard,
    MatCardHeader,
    MatCardActions,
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
    FormsModule,
    MatFabButton,
    FormControlErrorsComponent,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
    MatFormField,
    MatButton,
    MatInputModule,
    MatDivider
  ],
  templateUrl: './supplier-company.component.html',
  standalone: true,
  styleUrl: './supplier-company.component.scss',

})
export class SupplierCompanyComponent implements OnInit, AfterViewInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private supplierCompanyService = inject(SupplierCompanyService);
  private errorHandler = inject(ErrorHandlerService)
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  protected displayedColumns = ['COMPANY_NAME', 'REGISTRATION_NUMBER', 'MAIN_PHONE'];
  protected pageSizeOptions = [5, 10, 15, 20, 25, 30, 50, 100];
  protected showFirstLastButton = true;
  protected queryParams: SupplierCompanyParamsModel = new SupplierCompanyParamsModel();
  protected dataSource!: TableDatasourceModel<CompanyModel>;
  protected loadingStatus$: Observable<LoadingStatusEnum>;
  private subscriptions: Subscription[] = [];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  form = this.createForm();
  criteria: SupplierCompanyCriteriaModel = new SupplierCompanyCriteriaModel();
  errors: IFormGlobalError[] = [];

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.dataSource = new TableDatasourceModel<CompanyModel>(
      this.supplierCompanyService,
      this.errorHandler,
      this.loadingService,
      null,
      (args: void | any[]): Observable<PageResponse<CompanyModel>> => {
        if (args) {
          return this.supplierCompanyService.search(args[0], args[1]);
        } else {
          throw new Error('Wrong number of arguments');
        }
      },
    );
    this.loadDataSource();
  }

  ngAfterViewInit(): void {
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
  get companyName() {
    return this.form.controls.companyName;
  }

  sortChangeEvent(sort: Sort): void {
    if (!sort.active || sort.direction === '') {
      return;
    }
    this.queryParams.order = sort.direction === 'asc' ? OrderEnum.ASC : OrderEnum.DESC;
    this.queryParams.sortColumn = sort.active as SupplierCompanyColumnEnum;
    this.loadDataSource();
  }

  onRowClicked(row: CompanyModel) {
    this.router.navigate(['suppliers-companies', row.companyId]);
  }

  onAddCompany() {
    this.router.navigate([`/suppliers-companies/add`]);
  }
  private loadDataSource(): void {
    this.dataSource.load([this.queryParams, this.criteria]);
  }
  private createForm() {
    return this.formBuilder.group({
      companyName: this.formBuilder.control<string | null>(null),
    });
  }

  onReset() {
    this.companyName.setValidators(null);
    this.criteria.companyName = null;
    this.form.reset();
    this.loadDataSource();
  }

  onSearch() {
    this.setValidators();
    if (this.form.valid) {
      this.criteria.companyName = this.companyName.value;
      this.loadDataSource();
    }
  }
  private setValidators() {
    this.companyName.setValidators(Validators.required);
    triggerValidation(this.form);
  }
}
