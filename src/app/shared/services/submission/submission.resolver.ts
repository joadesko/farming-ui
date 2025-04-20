import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {SubmissionModel} from '../../../models/submission/submission.model';
import {SubmissionService} from './submission.service';

export const submissionResolver: ResolveFn<SubmissionModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot,) => {
  const submissionId = route.paramMap.get("submissionId");
  if (!submissionId) {
    return null;
  }
  const submissionService = inject(SubmissionService);
  return submissionService.getSubmission(submissionId);
  }
