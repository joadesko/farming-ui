import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {UserModel} from '../../../models/user/user.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {UserParamsModel, UserTypeEnum} from '../../../models/user/userParams.model';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {plainToInstance} from 'class-transformer';
import {SignUpModel} from '../../../models/account/sign-up.model';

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

  getControllers(queryParams: UserParamsModel): Observable<PageResponse<UserModel>> {
    const url = `${environment.apiRoot}/controllers`;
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

  getProducers(queryParams: UserParamsModel): Observable<PageResponse<UserModel>> {
    const url = `${environment.apiRoot}/producers`;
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

  async saveUser(userModel: UserModel, userType: UserTypeEnum) : Promise<UserModel> {
    const headers = new HttpHeaders({'userType': userType});
    const user$ = this.http.post<UserModel>(`${environment.apiRoot}/users`, userModel, {headers: headers});
    return firstValueFrom(user$);
  }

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
