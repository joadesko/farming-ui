import {Component, inject, OnInit, ViewChild} from '@angular/core';
import {CampaignModel} from '../../models/campaign/campaign.model';
import {SubmissionService} from '../../shared/services/submission/submission.service';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Observable, Subscription} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {MatPaginator} from '@angular/material/paginator';
import {TranslateModule} from '@ngx-translate/core';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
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
  MatTable,
  MatTableDataSource
} from '@angular/material/table';
import {MatFormField, MatInput} from '@angular/material/input';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatDivider} from '@angular/material/divider';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatOption, MatSelect} from '@angular/material/select';
import {MatIcon} from '@angular/material/icon';
import {
  CompanyAllocationFertilizerModel
} from '../../models/campaign/company-allocation/company-allocation-fertilizer.model';
import {CampaignService} from '../../shared/services/campaign/campaign.service';
import {SupplierCompanyModel} from '../../models/supplier-company/supplier-company.model';
import {
  CampaignCompanyAllocationFertilizerModel
} from '../../models/campaign/company-allocation/campaign-company-allocation-fertilizer.model';
import {MatLabel} from '@angular/material/form-field';

@Component({
  selector: 'app-campaign-allocation',
  imports: [
    TranslateModule,
    MatCell,
    MatCellDef,
    MatColumnDef,
    MatFormField,
    MatHeaderCell,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatRowDef,
    MatTable,
    ReactiveFormsModule,
    MatHeaderCellDef,
    MatNoDataRow,
    FormsModule,
    MatSelect,
    MatLabel,
    MatFormField,
    MatOption,
    MatDivider,
    MatCardContent,
    MatCardTitle,
    MatCard,
    MatCardHeader,
  ],
  templateUrl: './campaign-allocation.component.html',
  standalone: true,
  styleUrl: './campaign-allocation.component.scss'
})
export class CampaignAllocationComponent implements OnInit{
  campaigns: CampaignModel[] = [];

  private submissionService = inject(SubmissionService);
  private loadingService = inject(LoadingService);
  private errorHandler = inject(ErrorHandlerService);
  private route = inject(ActivatedRoute);
  displayColumns: string[] = ['FERTILIZER_TYPE', 'SELLING_UNIT_PRICE', 'GRANTED_QUANTITY'];
  dataSource: MatTableDataSource<CompanyAllocationFertilizerModel> = new MatTableDataSource<CompanyAllocationFertilizerModel>([]);
  loadingStatus$: Observable<LoadingStatusEnum>;
  campaignCode: number | null = null;
  private campaignService = inject(CampaignService);
  private routeDataName = "company"
  private supplierCompanyData!: SupplierCompanyModel;

  constructor() {
    this.loadingStatus$ = this.loadingService.loadingStatusSub.asObservable();
  }

  ngOnInit(): void {
    this.supplierCompanyData = this.route.snapshot.data[this.routeDataName];
    this.loadCampaigns().then(value => {
      this.campaigns = value;
      this.campaignCode = this.campaigns[0].campaignId;
      this.loadDataSource();
    });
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

  onCampaignChange() {
    this.loadDataSource();

  }

  private loadDataSource(): void {
    if (this.campaignCode && this.supplierCompanyData.company?.companyId) {
      this.retrieveCampaignCompanyAllocationData(this.campaignCode, this.supplierCompanyData.company.companyId).then(
        value => {
          if (value.allocationData) {
            this.dataSource.data = value.allocationData;
          }
        }
      )
    }  }

  private async retrieveCampaignCompanyAllocationData(campaignId: number, companyId: number): Promise<CampaignCompanyAllocationFertilizerModel> {
    this.loadingService.initLoadingCount();
    try {
      const data = await this.campaignService.retrieveCampaignCompanyAllocation(campaignId, companyId);
      this.loadingService.decrementLoadingCount();
      return data;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return new CampaignCompanyAllocationFertilizerModel();
    }
  }

}
