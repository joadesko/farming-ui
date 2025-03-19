import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../../shared/guard/access.guard';
import {userResolver} from '../../shared/services/user/user.resolver';

export const controllerManagementRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./controller/controller.component').then(mod =>mod.ControllerComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: 'add',
    loadComponent: () => import('./controller-detail/controller-detail.component').then(mod =>mod.ControllerDetailComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: ':userId',
    loadComponent: () => import('./controller-detail/controller-detail.component').then(mod =>mod.ControllerDetailComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      user : userResolver
    }
  }
]
