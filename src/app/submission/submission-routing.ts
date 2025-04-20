import {Routes} from '@angular/router';
import {isUserAuthenticated} from '../shared/guard/access.guard';
import {userResolver} from '../shared/services/user/user.resolver';
import {submissionResolver} from '../shared/services/submission/submission.resolver';

export const submissionRouting: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./submission/submission.component').then(mod => mod.SubmissionComponent),
    canActivate: [isUserAuthenticated],
  },
  {
    path: ':submissionId',
    loadComponent: () => import('./submission-detail/submission-detail.component').then(mod =>mod.SubmissionDetailComponent),
    canActivate: [isUserAuthenticated],
    resolve: {
      submissionData : submissionResolver
    }
  }
]
