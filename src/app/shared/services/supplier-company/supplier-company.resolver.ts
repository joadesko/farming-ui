import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {SupplierCompanyModel} from '../../../models/supplier-company/supplier-company.model';
import {SupplierCompanyService} from './supplier-company.service';

export const supplierCompanyResolver: ResolveFn<SupplierCompanyModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot) => {
  const supplierCompanyId = route.paramMap.get("supplierCompanyId");
  if (!supplierCompanyId) {
    return null;
  }
  const supplierCompanyService = inject(SupplierCompanyService);
  return supplierCompanyService.retrieveSupplierCompany(supplierCompanyId);
  }
