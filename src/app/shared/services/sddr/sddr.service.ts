import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {DirectionModel} from '../../../models/direction/direction.model';
import {DirectionUserParamsModel} from '../../../models/direction/direction-user-params-model';
import {DirectionUserCriteriaModel, DirectionUserModel} from '../../../models/direction/direction-user.model';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {SddrParamsModel} from '../../../models/sddr/sddr-params-model';
import {SddrModel} from '../../../models/sddr/sddr-model';
import {CampaignModel} from '../../../models/campaign/campaign.model';

@Injectable({
  providedIn: 'root'
})
export class SddrService {
  http = inject(HttpClient);

  retrieveSddr(queryParams: SddrParamsModel): Observable<PageResponse<SddrModel>> {
    const url = `${environment.apiRoot}/sddrs`;
    return this.http
      .put<PageResponse<SddrModel>>(url,null,{
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<SddrModel>) => {
          response.results = plainToInstance(SddrModel, response.results);
          return response;
        })
      )
  }

  async getSddrById(sddrId: string): Promise<SddrModel> {
    const sddr$ = this.http.get<SddrModel>(
      `${environment.apiRoot}/sddrs/${sddrId}`);
    return await firstValueFrom(sddr$);
  }

  async getSddrByUserId(userId: string): Promise<SddrModel> {
    return firstValueFrom(this.http.get<SddrModel>(`${environment.apiRoot}/sddr`, {
      headers: new HttpHeaders({userId})
    }));
  }

  async updateSddr(sddrModel: SddrModel) : Promise<SddrModel> {
    const sddr$ = this.http.put<SddrModel>(`${environment.apiRoot}/sddrs/${sddrModel.id}`, instanceToPlain(sddrModel));
    return firstValueFrom(sddr$);
  }

}
