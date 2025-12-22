import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../shared/guard/access.guard';
import {directionResolver} from '../shared/services/direction/direction.resolver';

export const directionManagementRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./direction-user/direction-user.component').then(mod =>mod.DirectionUserComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      directionData : directionResolver
    }
  },
  {
    path: 'agents',
    loadComponent: () => import('./direction-agent/direction-agents.component').then(mod =>mod.DirectionAgentsComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      directionData : directionResolver
    }
  }

]
