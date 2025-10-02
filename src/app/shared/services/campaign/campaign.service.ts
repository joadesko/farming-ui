import {inject, Injectable, signal} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {environment} from '../../../../environments/environment';
import {plainToInstance} from 'class-transformer';
import {CampaignParamsModel} from '../../../models/campaign/campaignParams.model';
import {CAMPAIGN_ID, CampaignModel} from '../../../models/campaign/campaign.model';
import {
  CampaignGovernmentAllocationFertilizerModel
} from '../../../models/campaign/government-allocation/campaign-government-allocation-fertilizer.model';
import {
  CampaignCompanyAllocationFertilizerModel
} from '../../../models/campaign/company-allocation/campaign-company-allocation-fertilizer.model';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';

@Injectable({
  providedIn: 'root'
})
export class CampaignService {

  http = inject(HttpClient);

  private _campaign = new CampaignModel();
  campaignSignal = signal<CampaignModel>(new CampaignModel());


  getCampaign(): CampaignModel {
    return this._campaign;
  }

  setCampaign(value: CampaignModel) {
    this._campaign = value;
  }

  retrieveCampaigns(queryParams: CampaignParamsModel): Observable<PageResponse<CampaignModel>> {
    const url = `${environment.apiRoot}/campaigns`;
    return this.http
      .get<PageResponse<CampaignModel>>(url, {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<CampaignModel>) => {
          response.results = plainToInstance(CampaignModel, response.results);
          return response;
        })
      )
  }

  async getCampaignById(campaignId: string): Promise<CampaignModel> {
    const campaign$ = this.http.get<CampaignModel>(
      `${environment.apiRoot}/campaigns/${campaignId}`);
    return await firstValueFrom(campaign$);
  }

  async createCampaign(campaignModel: CampaignModel): Promise<CampaignModel> {
    const campaign$ = this.http.post<CampaignModel>(`${environment.apiRoot}/campaigns`, campaignModel);
    return firstValueFrom(campaign$);
  }

  async updateCampaign(campaignModel: CampaignModel): Promise<CampaignModel> {
    const campaign$ = this.http.put<CampaignModel>(`${environment.apiRoot}/campaigns/${campaignModel.campaignId}`, campaignModel);
    return firstValueFrom(campaign$);
  }


  async handleGovernmentAllocation(governmentAllocation: CampaignGovernmentAllocationFertilizerModel): Promise<CampaignGovernmentAllocationFertilizerModel> {
    const allocationData$ = this.http.post<CampaignGovernmentAllocationFertilizerModel>(`${environment.apiRoot}/campaigns/government-allocation`, governmentAllocation);
    return firstValueFrom(allocationData$);
  }

  async retrieveCampaignGovernmentAllocation(campaignId: number): Promise<CampaignGovernmentAllocationFertilizerModel> {
    const allocationData$ = this.http.get<CampaignGovernmentAllocationFertilizerModel>(`${environment.apiRoot}/campaigns/${campaignId}/government-allocation`);
    return firstValueFrom(allocationData$);
  }

  async handleCompanyAllocation(companyAllocation: CampaignCompanyAllocationFertilizerModel): Promise<CampaignCompanyAllocationFertilizerModel> {
    const allocationData$ = this.http.post<CampaignCompanyAllocationFertilizerModel>(`${environment.apiRoot}/campaigns/company-allocation`, companyAllocation);
    return firstValueFrom(allocationData$);
  }

  async retrieveCampaignCompanyAllocation(campaignId: number, companyId: number): Promise<CampaignCompanyAllocationFertilizerModel> {
    const allocationData$ = this.http.get<CampaignCompanyAllocationFertilizerModel>(`${environment.apiRoot}/campaigns/${campaignId}/company-allocation/${companyId}`);
    return firstValueFrom(allocationData$);
  }
}
