import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../shared/guard/access.guard';
import {supplierCompanyResolver} from '../shared/services/supplier-company/supplier-company.resolver';

export const controllerManagementRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./supplier-company.component').then(mod =>mod.SupplierCompanyComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: 'add',
    loadComponent: () => import('./supplier-company-detail/supplier-company-detail.component').then(mod =>mod.SupplierCompanyDetailComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: ':supplierCompanyId',
    loadComponent: () => import('./supplier-company-detail/supplier-company-detail.component').then(mod =>mod.SupplierCompanyDetailComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      supplierCompany : supplierCompanyResolver
    }
  }

]
