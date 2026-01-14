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
    loadComponent: () => import('./supplier-company-step/supplier-company-step.component').then(mod =>mod.SupplierCompanyStepComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: ':supplierCompanyId',
    loadComponent: () => import('./supplier-company-step/supplier-company-step.component').then(mod =>mod.SupplierCompanyStepComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      supplierCompany : supplierCompanyResolver
    }
  }

]
