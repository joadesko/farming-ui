import {inject, Injectable} from '@angular/core';
import {CampaignModel} from '../../../models/campaign/campaign.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {
  SubmissionCriteriaModel,
  SubmissionModel,
  SubmissionParamsModel
} from '../../../models/submission/submission.model';
import {UserModel} from '../../../models/user/user.model';
import {UserTypeEnum} from '../../../models/user/userParams.model';
import {ApproveSubmissionModel} from '../../../models/submission/approve-submission.model';

@Injectable({
  providedIn: 'root'
})
export class SubmissionService {

  http = inject(HttpClient);
  private _submissionModel: SubmissionModel | null = null;


  async retrieveCampaignForSubmissionPage() : Promise<CampaignModel[]> {
    const campaign$ = this.http.get<CampaignModel[]>(`${environment.apiRoot}/submissions/campaigns`);
    return firstValueFrom(campaign$);
  }

  retrieveSubmissions(queryParams: SubmissionParamsModel, criteria: SubmissionCriteriaModel): Observable<PageResponse<SubmissionModel>> {
    const url = `${environment.apiRoot}/submissions`;
    return this.http
      .put <PageResponse<SubmissionModel>>(url, instanceToPlain(criteria),{
        params: new HttpParams()
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<SubmissionModel>) => {
          response.results = plainToInstance(SubmissionModel, response.results);
          return response;
        })
      )
  }

  async getSubmission(submissionId: string): Promise<SubmissionModel> {
    const submission$ = this.http.get<SubmissionModel>(
      `${environment.apiRoot}/submissions/${submissionId}`);
    return  await firstValueFrom(submission$);
  }

  async retrieveAllSuppliersForSubmissionPage() : Promise<UserModel[]> {
    const user$ = this.http.get<UserModel[]>(`${environment.apiRoot}/submissions/suppliers`);
    return firstValueFrom(user$);
  }

  async saveSubmissionResponse(approveSubmissionModel: ApproveSubmissionModel) : Promise<void> {
    console.log("data => ",approveSubmissionModel)
    const response$ = this.http.post<UserModel>(`${environment.apiRoot}/grant-response`, approveSubmissionModel);
    await firstValueFrom(response$);
  }
}


