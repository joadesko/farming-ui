import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../../shared/guard/access.guard';
import {userResolver} from '../../shared/services/user/user.resolver';

export const agentManagementRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./agents.component').then(mod =>mod.AgentsComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: 'add',
    loadComponent: () => import('./agent-detail/agent-detail.component').then(mod =>mod.AgentDetailComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: ':userId',
    loadComponent: () => import('./agent-detail/agent-detail.component').then(mod =>mod.AgentDetailComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      user : userResolver
    }
  }
]
