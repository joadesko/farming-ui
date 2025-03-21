import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../shared/guard/access.guard';
import {userResolver} from '../shared/services/user/user.resolver';
import {campaignResolver} from '../shared/services/campaign/campaign.resolver';

export const campaignManagementRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./campaigns.component').then(mod =>mod.CampaignsComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: 'add',
    loadComponent: () => import('./campaign-detail/campaign-detail.component').then(mod =>mod.CampaignDetailComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: ':campaignId',
    loadComponent: () => import('./campaign-detail/campaign-detail.component').then(mod =>mod.CampaignDetailComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      campaign : campaignResolver
    }
  }
]
