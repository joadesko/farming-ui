import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../../../environments/environment';
import {firstValueFrom} from 'rxjs';
import {instanceToPlain} from 'class-transformer';
import {CompanyServicePointModel} from '../../../../models/company/service-point/company-service-point.model';
import {CompanyCriteria} from '../../../../models/company/company-criteria.model';
import {PaymentMethod} from '../../../../models/payment-method/payment-method.model';
import {CompanyPaymentMethod} from '../../../../models/company/company-payment-method/company-payment-method.model';

@Injectable({
  providedIn: 'root'
})
export class PaymentMethodService {
  http = inject(HttpClient);


  async retrievePaymentMethods(): Promise<PaymentMethod[]> {
    const paymentMethods$ = this.http.get<PaymentMethod[]>(`${environment.apiRoot}/payment-methods`);
    return firstValueFrom(paymentMethods$);
  }

  async retrieveCompanyPaymentMethods(criteria: CompanyCriteria): Promise<CompanyPaymentMethod[]> {
    const companyPaymentMethods$ = this.http.put<CompanyPaymentMethod[]>(`${environment.apiRoot}/company-payment-method`,instanceToPlain(criteria));
    return firstValueFrom(companyPaymentMethods$);
  }


  async createCompanyPaymentMethod(companyPaymentMethod: CompanyPaymentMethod): Promise<CompanyPaymentMethod> {
    const data$ = this.http.post<CompanyPaymentMethod>(`${environment.apiRoot}/company-payment-method`, instanceToPlain(companyPaymentMethod));
    return firstValueFrom(data$);
  }

  async updateCompanyPaymentMethod(companyPaymentMethod: CompanyPaymentMethod): Promise<CompanyServicePointModel> {
    const servicePoint$ = this.http.put<CompanyServicePointModel>(`${environment.apiRoot}/company-payment-method/${companyPaymentMethod.id}`, instanceToPlain(companyPaymentMethod));
    return firstValueFrom(servicePoint$);
  }

  async deleteCompanyPaymentMethod(companyPaymentMethod: CompanyPaymentMethod): Promise<void> {
    const delete$ = this.http.delete<CompanyServicePointModel>(`${environment.apiRoot}/company-payment-method/${companyPaymentMethod.companyId}/${companyPaymentMethod.id}`);
      await firstValueFrom(delete$)
  }

}
