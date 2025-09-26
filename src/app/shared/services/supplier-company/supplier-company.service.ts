import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {environment} from '../../../../environments/environment';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {SupplierCompanyParamsModel} from '../../../models/supplier-company/supplier-company-params.model';
import {SupplierCompanyModel} from '../../../models/supplier-company/supplier-company.model';
import {AgentModel} from '../../../models/agent/agent.model';
import {CompanyModel} from '../../../models/company/company.model';

@Injectable({
  providedIn: 'root'
})
export class SupplierCompanyService {

  http = inject(HttpClient);

  search(queryParams: SupplierCompanyParamsModel): Observable<PageResponse<SupplierCompanyModel>> {
    const url = `${environment.apiRoot}/suppliers-companies`;
    return this.http
      .get<PageResponse<SupplierCompanyModel>>(url, {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<SupplierCompanyModel>) => {
          response.results = plainToInstance(SupplierCompanyModel, response.results);
          return response;
        })
      )
  }
  async createSupplierCompany(supplierCompany: SupplierCompanyModel): Promise<SupplierCompanyModel> {
    const supplierCompany$ = this.http.post<SupplierCompanyModel>(`${environment.apiRoot}/suppliers-companies`, instanceToPlain(supplierCompany));
    return firstValueFrom(supplierCompany$);
  }

  async updateSupplierCompany(companyId: number, supplierCompany: SupplierCompanyModel): Promise<SupplierCompanyModel> {
    const supplierCompany$ = this.http.put<SupplierCompanyModel>(`${environment.apiRoot}/suppliers-companies/${companyId}`, instanceToPlain(supplierCompany));
    return firstValueFrom(supplierCompany$);
  }

  async retrieveSupplierCompany(companyId: string): Promise<SupplierCompanyModel> {
    const supplierCompany$ = this.http.get<SupplierCompanyModel>(
      `${environment.apiRoot}/suppliers-companies/${companyId}`);
    return await firstValueFrom(supplierCompany$);
  }

  async retrieveAllCompanies(): Promise<CompanyModel[]> {
    const companies$ = this.http.get<CompanyModel[]>(
      `${environment.apiRoot}/suppliers-companies-list`);
    return await firstValueFrom(companies$);
  }
}
