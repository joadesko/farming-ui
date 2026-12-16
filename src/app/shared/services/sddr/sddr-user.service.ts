import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {SddrUserCriteriaModel, SddrUserModel} from '../../../models/sddr/sddr-user.model';
import {SddrUserParamsModel} from '../../../models/sddr/sddr-user-params-model';
import {DirectionUserParamsModel} from '../../../models/direction/direction-user-params-model';
import {DirectionUserCriteriaModel, DirectionUserModel} from '../../../models/direction/direction-user.model';

@Injectable({
  providedIn: 'root'
})
export class SddrUserService {
  http = inject(HttpClient);

  searchUsers(queryParams: SddrUserParamsModel, criteria: SddrUserCriteriaModel): Observable<PageResponse<SddrUserModel>> {
    const url = `${environment.apiRoot}/sddrs/${criteria.sddrId}/users`;
    return this.http
      .put<PageResponse<SddrUserModel>>(url,  instanceToPlain(criteria), {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<SddrUserModel>) => {
          response.results = plainToInstance(SddrUserModel, response.results);
          return response;
        })
      )
  }


  async getUser(sddrId: number | null, userId: string): Promise<SddrUserModel> {
    const user = await firstValueFrom(this.http.get<SddrUserModel>(`${environment.apiRoot}/sddrs/${sddrId}/users/${encodeURIComponent(userId)}`));
    return plainToInstance(SddrUserModel, user);
  }

  async createUser(user: SddrUserModel): Promise<SddrUserModel> {
    return firstValueFrom(this.http.post<SddrUserModel>(`${environment.apiRoot}/sddrs/${user.sddrId}/users`, instanceToPlain(user)));
  }

  async updateUser(user: SddrUserModel): Promise<SddrUserModel> {
    return firstValueFrom(this.http.put<SddrUserModel>(`${environment.apiRoot}/sddrs/${user.sddrId}/users/${encodeURIComponent(user.userId!)}`, instanceToPlain(user)));
  }

  async retrieveSddrAdminUser(sddrId: number) : Promise<SddrUserModel | null> {
    const sddrAdmin$ = this.http.get<SddrUserModel | null>(`${environment.apiRoot}/sddrs/${sddrId}/super-admin`);
    return firstValueFrom(sddrAdmin$);
  }

  async createSddrSuperAdminUser(sddrUserModel: SddrUserModel) : Promise<SddrUserModel> {

    const sddrSuperAdmin$ = this.http.post<SddrUserModel>(`${environment.apiRoot}/sddrs/${sddrUserModel.sddrId}/super-admin`,
      instanceToPlain(sddrUserModel));
    return firstValueFrom(sddrSuperAdmin$);
  }

  async updateSddrSuperAdminUser(sddrUserModel: SddrUserModel) : Promise<SddrUserModel> {
    const sddrSuperAdmin$ = this.http.put<SddrUserModel>(`${environment.apiRoot}/sddrs/${sddrUserModel.sddrId}/super-admin`, instanceToPlain(sddrUserModel));
    return firstValueFrom(sddrSuperAdmin$);
  }

  async createAdmin(user: SddrUserModel): Promise<SddrUserModel> {
    return firstValueFrom(this.http.post<SddrUserModel>(`${environment.apiRoot}/sddrs/${user.sddrId}/admins`, instanceToPlain(user)));
  }

  async getAdmin(sddrId: number, userId: string): Promise<SddrUserModel | null> {
    const user = await firstValueFrom(this.http.get<SddrUserModel | null>(`${environment.apiRoot}/sddrs/${sddrId}/admins/${encodeURIComponent(userId)}`));
    return user ? plainToInstance(SddrUserModel, user) : null;
  }

  async updateAdmin(user: SddrUserModel): Promise<SddrUserModel> {
    return firstValueFrom(this.http.put<SddrUserModel>(`${environment.apiRoot}/sddrs/${user.sddrId}/admins/${encodeURIComponent(user.userId!)}`, instanceToPlain(user)));
  }

}
