import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../shared/guard/access.guard';
import {sddrResolver, sddrUserResolver} from '../shared/services/sddr/sddr.resolver';

export const sddrDirectionManagementRouting: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./sddr-user/sddr-user.component').then(mod => mod.SddrUserComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      sddrUserData : sddrUserResolver
    }
  },
  {
    path: 'agents',
    loadComponent: () => import('./sddr-agents/sddr-agents.component').then(mod => mod.SddrAgentsComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      sddrUserData : sddrUserResolver
    }
  }
]
