import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {UserModel} from '../../../models/user/user.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {AgentParamsModel} from '../../../models/agent/agent-params-model';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {ProducerModel} from '../../../models/producer/producer.model';
import {InternalUserParamsModel} from '../../../models/internal-user/internal-user-params-model';
import {InternalUserCriteriaModel, InternalUserModel} from '../../../models/internal-user/internal-user.model';
import {AgentModel} from '../../../models/agent/agent.model';
import {AgentCriteriaModel, AgentPageModel} from '../../../models/agent/agent-page.model';

@Injectable({
  providedIn: 'root'
})
export class InternalUserService {
  http = inject(HttpClient);

  search(queryParams: InternalUserParamsModel, criteria: InternalUserCriteriaModel): Observable<PageResponse<InternalUserModel>> {
    const url = `${environment.apiRoot}/internal-users`;
    return this.http
      .put<PageResponse<InternalUserModel>>(url,  instanceToPlain(criteria), {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<InternalUserModel>) => {
          response.results = plainToInstance(InternalUserModel, response.results);
          return response;
        })
      )
  }

  async createInternalUser(internalUserModel: InternalUserModel) : Promise<InternalUserModel> {
    const internalUser$ = this.http.post<InternalUserModel>(`${environment.apiRoot}/internal-users`, instanceToPlain(internalUserModel));
    return firstValueFrom(internalUser$);
  }

  async updateInternalUser(internalUserModel: InternalUserModel) : Promise<InternalUserModel> {
    const internalUser$ = this.http.put<InternalUserModel>(`${environment.apiRoot}/internal-users/${internalUserModel.userId}`, instanceToPlain(internalUserModel));
    return firstValueFrom(internalUser$);
  }
  async getInternalUser(internalUserId: string) : Promise<InternalUserModel> {
    const internalUser$ = this.http.get<InternalUserModel>(
      `${environment.apiRoot}/internal-users/${internalUserId}`);
    return  await firstValueFrom(internalUser$);

  }

}
