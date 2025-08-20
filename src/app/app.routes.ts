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
  {path: 'suppliers-companies',
    loadChildren: () => import('./supplier-company/supplier-company-management-routing').then(mod => mod.controllerManagementRoutes),
  },
  {path: 'suppliers',
    loadChildren: () => import('./users/suppliers/supplier-management-routing').then(mod => mod.controllerManagementRoutes),
  },
  {path: 'campaigns',
    loadChildren: () => import('./campaigns/campaigns-management-routing').then(mod => mod.campaignManagementRoutes),
  },
  {path: 'submissions',
    loadChildren: () => import('./submission/submission-routing').then(mod => mod.submissionRouting),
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
