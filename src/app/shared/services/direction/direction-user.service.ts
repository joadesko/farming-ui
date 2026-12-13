import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {DirectionUserParamsModel} from '../../../models/direction/direction-user-params-model';
import {DirectionUserCriteriaModel, DirectionUserModel} from '../../../models/direction/direction-user.model';

@Injectable({
  providedIn: 'root'
})
export class DirectionUserService {
  http = inject(HttpClient);

  search(queryParams: DirectionUserParamsModel, criteria: DirectionUserCriteriaModel): Observable<PageResponse<DirectionUserModel>> {
    const url = `${environment.apiRoot}/directions/${criteria.directionId}/users`;
    return this.http
      .put<PageResponse<DirectionUserModel>>(url,  instanceToPlain(criteria), {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<DirectionUserModel>) => {
          response.results = plainToInstance(DirectionUserModel, response.results);
          return response;
        })
      )
  }

  async createDirectionUser(directionUserModel: DirectionUserModel) : Promise<DirectionUserModel> {
    const directionUser$ = this.http.post<DirectionUserModel>(`${environment.apiRoot}/directions/${directionUserModel.directionId}/users`,
      instanceToPlain(directionUserModel));
    return firstValueFrom(directionUser$);
  }

  async updateDirectionUser(directionUserModel: DirectionUserModel) : Promise<DirectionUserModel> {
    const internalUser$ = this.http.put<DirectionUserModel>(`${environment.apiRoot}/directions/${directionUserModel.directionId}/users/${encodeURIComponent(directionUserModel.userId!)}`, instanceToPlain(directionUserModel));
    return firstValueFrom(internalUser$);
  }

  async getDirectionUser(directionId: number | null, directionUserId: string) : Promise<DirectionUserModel> {
    const internalUser$ = this.http.get<DirectionUserModel>(
      `${environment.apiRoot}/directions/${directionId}/users/${encodeURIComponent(directionUserId)}`);
    return  await firstValueFrom(internalUser$);

  }

}
