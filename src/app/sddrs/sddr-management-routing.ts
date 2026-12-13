import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../shared/guard/access.guard';
import {sddrResolver} from '../shared/services/sddr/sddr.resolver';

export const sddrManagementRouting: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./sddr.component').then(mod =>mod.SddrComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: ':sddrId',
    loadComponent: () => import('./sddr-step/sddr-step.component').then(mod =>mod.SddrStepComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      sddrData : sddrResolver
    }
  }
]
