import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../shared/guard/access.guard';
import {currentSddrResolver} from '../shared/services/sddr/current-sddr.resolver';

export const sddrDirectionManagementRouting: Routes = [
  {
    path: '',
    canActivate: [isUserAuthenticated],
    resolve: {sddrData: currentSddrResolver},
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./sddr-user/sddr-user.component').then(mod => mod.SddrUserComponent),
      },
      {
        path: 'agents',
        loadComponent: () => import('./sddr-agents/sddr-agents.component').then(mod => mod.SddrAgentsComponent),
      },
    ]
  }
]
