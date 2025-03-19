import {Routes} from '@angular/router';
import {AccountComponent} from './account/account.component';
import {isUserAuthenticated} from './shared/guard/access.guard';
import {HomeComponent} from './home/home.component';

export const routes: Routes = [
  {path: '', component: HomeComponent, pathMatch: "full"},
  {path: 'agents',
  loadChildren: () => import('./agents/agent-management-routing').then(mod => mod.agentManagementRoutes),
  },
  {path: 'producers',
  loadComponent: () => import('./registration/producer/producer.component').then(mod =>mod.ProducerComponent),
  canActivate: [isUserAuthenticated]
  },
  {path: 'controllers',
    loadChildren: () => import('./registration/controllers/controller-management-routing').then(mod => mod.controllerManagementRoutes),
  },
  {path: 'campaigns',
   loadComponent: () => import('./campaigns/campaigns.component').then(mod =>mod.CampaignsComponent),
    canActivate: [isUserAuthenticated]
  },
  {path: 'profile',
    loadComponent: () => import('./profile/profile.component').then(mod =>mod.ProfileComponent),
    canActivate: [isUserAuthenticated]
  },
  {path: 'login', component: AccountComponent},
  {
    path: '**',
    redirectTo: '/'
  }
];
