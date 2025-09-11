import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {environment} from '../../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {
  ServicePointParamsModel
} from '../../../../models/company/service-point/company-service-point-params.model';
import {CompanyServicePointModel} from '../../../../models/company/service-point/company-service-point.model';
import {CompanyCriteria} from '../../../../models/company/company-criteria.model';

@Injectable({
  providedIn: 'root'
})
export class ServicePointService {
  http = inject(HttpClient);


  search(queryParams: ServicePointParamsModel, criteria: CompanyCriteria): Observable<PageResponse<CompanyServicePointModel>> {
    const url = `${environment.apiRoot}/company-service-points`;
    return this.http
      .put<PageResponse<CompanyServicePointModel>>(url, instanceToPlain(criteria), {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<CompanyServicePointModel>) => {
          response.results = plainToInstance(CompanyServicePointModel, response.results);
          return response;
        })
      )
  }


  async createServicePoint(servicePointModel: CompanyServicePointModel): Promise<CompanyServicePointModel> {
    const servicePoint$ = this.http.post<CompanyServicePointModel>(`${environment.apiRoot}/company-service-points`, instanceToPlain(servicePointModel));
    return firstValueFrom(servicePoint$);
  }

  async updateServicePoint(servicePointModel: CompanyServicePointModel): Promise<CompanyServicePointModel> {
    const servicePoint$ = this.http.put<CompanyServicePointModel>(`${environment.apiRoot}/company-service-points/${servicePointModel.servicePointId}`, instanceToPlain(servicePointModel));
    return firstValueFrom(servicePoint$);
  }

}
