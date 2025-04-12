import {inject, Injectable} from '@angular/core';
import {CampaignModel} from '../../../models/campaign/campaign.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom} from 'rxjs';
import {HttpClient} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class SubmissionService {

  http = inject(HttpClient);

  async retrieveCampaignForSubmissionPage() : Promise<CampaignModel[]> {
    const campaign$ = this.http.get<CampaignModel[]>(`${environment.apiRoot}/submissions/campaigns`);
    return firstValueFrom(campaign$);
  }
}
