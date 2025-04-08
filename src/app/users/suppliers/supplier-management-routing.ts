import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../../shared/guard/access.guard';
import {userResolver} from '../../shared/services/user/user.resolver';

export const controllerManagementRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./supplier/supplier.component').then(mod =>mod.SupplierComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: 'add',
    loadComponent: () => import('./supplier-detail/supplier-detail.component').then(mod =>mod.SupplierDetailComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: ':userId',
    loadComponent: () => import('./supplier-detail/supplier-detail.component').then(mod =>mod.SupplierDetailComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      user : userResolver
    }
  }
]
