import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {environment} from '../../../../environments/environment';
import {plainToInstance} from 'class-transformer';
import {CampaignParamsModel} from '../../../models/campaign/campaignParams.model';
import {CampaignModel} from '../../../models/campaign/campaign.model';
import {UserModel} from '../../../models/user/user.model';
import {UserTypeEnum} from '../../../models/user/userParams.model';

@Injectable({
  providedIn: 'root'
})
export class CampaignService {

  http = inject(HttpClient);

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
    return  await firstValueFrom(campaign$);
  }

  async createCampaign(campaignModel: CampaignModel) : Promise<CampaignModel> {
    const campaign$ = this.http.post<CampaignModel>(`${environment.apiRoot}/campaigns`, campaignModel);
    return firstValueFrom(campaign$);
  }

  async updateUser(campaignModel: CampaignModel) : Promise<CampaignModel> {
    const campaign$ = this.http.put<CampaignModel>(`${environment.apiRoot}/campaigns/${campaignModel.campaignId}`, campaignModel);
    return firstValueFrom(campaign$);
  }

}
