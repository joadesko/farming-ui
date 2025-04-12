import {Component, inject, OnInit, viewChild} from '@angular/core';
import {RegionModel} from '../../models/country/region.model';
import {CampaignModel} from '../../models/campaign/campaign.model';
import {SubmissionParamModel} from '../../models/submission/submissionParam.model';
import {CampaignService} from '../../shared/services/campaign/campaign.service';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {Subscription} from 'rxjs';
import {CountryEnum} from '../../models/country/country.enum';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatIcon} from '@angular/material/icon';
import {MatMiniFabButton} from '@angular/material/button';
import {MatTooltip} from '@angular/material/tooltip';
import {TranslatePipe} from '@ngx-translate/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatOption} from '@angular/material/core';
import {MatSelect} from '@angular/material/select';
import {ContactComponent} from '../../contact/contact.component';
import {SubmissionService} from '../../shared/services/submission/submission.service';

@Component({
  selector: 'app-submission',
  imports: [
    MatCard,
    MatCardActions,
    MatCardHeader,
    MatCardTitle,
    MatIcon,
    MatMiniFabButton,
    MatTooltip,
    TranslatePipe,
    MatCardContent,
    FormsModule,
    MatFormField,
    MatLabel,
    MatOption,
    MatSelect,
    ReactiveFormsModule
  ],
  templateUrl: './submission.component.html',
  standalone: true,
  styleUrl: './submission.component.scss',
  providers: [LoadingService]
})
export class SubmissionComponent implements OnInit{
  campaigns: CampaignModel[] = [];
  submissionParams: SubmissionParamModel [] = [
    {code: 'ALL', name: 'Toutes'},
    {code: 'ACP', name: 'Accepté'},
    {code: 'INC', name: 'Incomplet'},
    {code: 'DEN', name: 'Refusé'}
  ]
  private submissionService = inject(SubmissionService);
  private loadingService = inject(LoadingService);
  private errorHandler = inject(ErrorHandlerService);
  private subscription: Subscription[] = [];
  status = "ALL";
  campaignCode: number | null = null;


  ngOnInit(): void {
    this.loadCampaigns().then(value => {
      this.campaigns = value;
      this.campaignCode = this.campaigns[0].campaignId;
    })
  }

  private async loadCampaigns() {
    this.loadingService.initLoadingCount();
    try {
      const campaignsData = await this.submissionService.retrieveCampaignForSubmissionPage();
      this.loadingService.decrementLoadingCount();
       campaignsData.sort((a, b) => {
        if (a.endedOn === null || b.endedOn === null) {
          return -1;
        }
        return new Date(a.endedOn).getTime() - new Date(a.endedOn).getTime();
      });
       return campaignsData;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      console.error(error);
      return [];
    }
  }

  onStatusChange() {
    console.log(this.status);

  }

  onCampaignChange() {
    console.log(this.campaignCode);

  }
}
