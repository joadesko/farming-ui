import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {SupplierCompanyModel} from '../../../models/supplier-company/supplier-company.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom} from 'rxjs';
import {PaymentMethod} from '../../../models/payment-method/payment-method.model';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {

  http = inject(HttpClient);


  async retrieveSupplierCompany(userId: string): Promise<SupplierCompanyModel> {
    const headers = new HttpHeaders({'userId': userId});
    const supplierCompany$ = this.http.get<SupplierCompanyModel>(
      `${environment.apiRoot}/suppliers-company`, {headers: headers});
    return await firstValueFrom(supplierCompany$);
  }

}
