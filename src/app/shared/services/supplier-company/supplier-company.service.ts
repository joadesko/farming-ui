import {inject, Injectable, signal} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {environment} from '../../../../environments/environment';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {
  SupplierCompanyCriteriaModel,
  SupplierCompanyParamsModel
} from '../../../models/supplier-company/supplier-company-params.model';
import {SupplierCompanyModel} from '../../../models/supplier-company/supplier-company.model';
import {CompanyModel} from '../../../models/company/company.model';
import {CompanyUserModel} from '../../../models/company/supplier/company-user.model';
import {CampaignModel} from '../../../models/campaign/campaign.model';

@Injectable({
  providedIn: 'root'
})
export class SupplierCompanyService {

  http = inject(HttpClient);
  companySignal = signal<CompanyModel>(new CompanyModel());


  search(queryParams: SupplierCompanyParamsModel, criteria: SupplierCompanyCriteriaModel): Observable<PageResponse<CompanyModel>> {
    const url = `${environment.apiRoot}/suppliers-companies`;
    return this.http
      .put<PageResponse<CompanyModel>>(url, instanceToPlain(criteria), {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<CompanyModel>) => {
          response.results = plainToInstance(CompanyModel, response.results);
          return response;
        })
      )
  }
  async createSupplierCompany(supplierCompany: CompanyModel): Promise<CompanyModel> {
    const supplierCompany$ = this.http.post<CompanyModel>(`${environment.apiRoot}/suppliers-companies`, instanceToPlain(supplierCompany));
    return firstValueFrom(supplierCompany$);
  }
  async createSupplierCompanyAdmin(companyAdmin: CompanyUserModel): Promise<CompanyUserModel> {
    const supplierCompanyAdmin$ = this.http.post<CompanyUserModel>(`${environment.apiRoot}/suppliers-companies-admin`, instanceToPlain(companyAdmin));
    return firstValueFrom(supplierCompanyAdmin$);
  }

  async updateSupplierCompany(company: CompanyModel): Promise<CompanyModel> {
    const supplierCompany$ = this.http.put<CompanyModel>(`${environment.apiRoot}/suppliers-companies/${company.companyId}`, instanceToPlain(company));
    return firstValueFrom(supplierCompany$);
  }

  async updateSupplierCompanyAdmin(companyAdmin: CompanyUserModel): Promise<SupplierCompanyModel> {
    const supplierCompanyAdmin$ = this.http.put<SupplierCompanyModel>(`${environment.apiRoot}/suppliers-companies-admin/${companyAdmin.userId}`, instanceToPlain(companyAdmin));
    return firstValueFrom(supplierCompanyAdmin$);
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
