import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../shared/guard/access.guard';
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
    path: 'payment-method',
    loadComponent: () => import('./payment-method/payment-method.component').then(mod =>mod.PaymentMethodComponent),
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
  {
    path: 'campaign-allocation',
    loadComponent: () => import('./campaign-allocation/campaign-allocation.component').then(mod =>mod.CampaignAllocationComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      company : companyResolver
    }
  },


]
