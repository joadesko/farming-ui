import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../../models/tableDatasource/page-response.model';
import {environment} from '../../../../../environments/environment';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {
  CompanySupplierParamsModel
} from '../../../../models/company/supplier/company-supplier-param.model';
import {CompanyUserModel} from '../../../../models/company/supplier/company-user.model';
import {CompanyCriteria} from '../../../../models/company/company-criteria.model';

@Injectable({
  providedIn: 'root'
})
export class SupplierService {

  http = inject(HttpClient);


  search(queryParams: CompanySupplierParamsModel, criteria: CompanyCriteria): Observable<PageResponse<CompanyUserModel>> {
    const url = `${environment.apiRoot}/suppliers`;
    return this.http
      .put<PageResponse<CompanyUserModel>>(url, instanceToPlain(criteria), {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<CompanyUserModel>) => {
          response.results = plainToInstance(CompanyUserModel, response.results);
          return response;
        })
      )
  }


  async createCompanySupplier(companyUserModel: CompanyUserModel): Promise<CompanyUserModel> {
    const supplier$ = this.http.post<CompanyUserModel>(`${environment.apiRoot}/suppliers`, instanceToPlain(companyUserModel));
    return firstValueFrom(supplier$);
  }

  async updateCompanySupplier(companyUserModel: CompanyUserModel): Promise<CompanyUserModel> {
    const supplier$ = this.http.put<CompanyUserModel>(`${environment.apiRoot}/suppliers/${companyUserModel.userId}`, instanceToPlain(companyUserModel));
    return firstValueFrom(supplier$);
  }
}
