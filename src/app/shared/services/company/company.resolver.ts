import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {SupplierCompanyModel} from '../../../models/supplier-company/supplier-company.model';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {CompanyService} from './company.service';

export const companyResolver: ResolveFn<SupplierCompanyModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot) => {
  let companyData = null;
    const json = localStorage.getItem(USER_STORAGE_KEY);
    const companyService = inject(CompanyService);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      const userId = sessionModel.userId;
      companyData =  companyService.retrieveSupplierCompany(userId);
  }
    return companyData;
}
