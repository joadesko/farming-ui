import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../shared/guard/access.guard';
import {supplierCompanyResolver} from '../shared/services/supplier-company/supplier-company.resolver';
import {agentResolver} from '../shared/services/agent/agent.resolver';
import {companyResolver} from '../shared/services/company/company.resolver';

export const companyManagementRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./company-detail/company-detail.component').then(mod =>mod.CompanyDetailComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      company : companyResolver
    }
  },
  {
    path: 'service-point',
    loadComponent: () => import('./service-point/service-point.component').then(mod =>mod.ServicePointComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      company : companyResolver
    }
  },
  {
    path: 'supplier',
    loadComponent: () => import('./supplier/supplier.component').then(mod =>mod.SupplierComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      company : companyResolver
    }
  },


]
