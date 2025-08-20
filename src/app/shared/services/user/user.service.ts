import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {UserModel} from '../../../models/user/user.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {AgentParamsModel} from '../../../models/agent/agent-params-model';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {ProducerModel} from '../../../models/producer/producer.model';
import {AgentModel} from '../../../models/agent/agent.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  http = inject(HttpClient);

  search(queryParams: AgentParamsModel, userType: String): Observable<PageResponse<UserModel>> {
    const url = `${environment.apiRoot}/${userType}`;
    return this.http
      .get<PageResponse<UserModel>>(url, {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<UserModel>) => {
          response.results = plainToInstance(UserModel, response.results);
          return response;
        })
      )
  }

  getProducers(queryParams: AgentParamsModel): Observable<PageResponse<ProducerModel>> {
    const url = `${environment.apiRoot}/producers`;
    return this.http
      .get<PageResponse<ProducerModel>>(url, {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<ProducerModel>) => {
          response.results = plainToInstance(ProducerModel, response.results);
          return response;
        })
      )

  }

  // async saveUser(userModel: UserModel, userType: UserTypeEnum) : Promise<UserModel> {
  //   const headers = new HttpHeaders({'userType': userType});
  //   const user$ = this.http.post<UserModel>(`${environment.apiRoot}/users`, instanceToPlain(userModel), {headers: headers});
  //   return firstValueFrom(user$);
  // }

  async updateUser(userModel: UserModel) : Promise<UserModel> {
    const user$ = this.http.put<UserModel>(`${environment.apiRoot}/users/${userModel.userId}`, userModel);
    return firstValueFrom(user$);
  }

  async getUserById(userId: string): Promise<UserModel> {
    const user$ = this.http.get<UserModel>(
      `${environment.apiRoot}/users/${userId}`);
    return  await firstValueFrom(user$);
  }

}
