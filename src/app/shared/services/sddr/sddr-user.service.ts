import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {DirectionUserParamsModel} from '../../../models/direction/direction-user-params-model';
import {DirectionUserCriteriaModel, DirectionUserModel} from '../../../models/direction/direction-user.model';
import {SddrUserModel} from '../../../models/sddr/sddr-user.model';

@Injectable({
  providedIn: 'root'
})
export class SddrUserService {
  http = inject(HttpClient);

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
