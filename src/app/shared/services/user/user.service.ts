import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {UserModel} from '../../../models/user/user.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {UserParamsModel} from '../../../models/user/userParams.model';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {plainToInstance} from 'class-transformer';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  http = inject(HttpClient);

  search(queryParams: UserParamsModel): Observable<PageResponse<UserModel>> {
    const url = `${environment.apiRoot}/agents`;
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

}
