import {Component, effect, inject} from '@angular/core';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {CampaignService} from '../../shared/services/campaign/campaign.service';
import {Router} from '@angular/router';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {MatStepper} from '@angular/material/stepper';
import {MatButton} from '@angular/material/button';
import {MatCardActions} from '@angular/material/card';
import {TranslateModule} from '@ngx-translate/core';
import {CampaignModel} from '../../models/campaign/campaign.model';
import {openConfirmationModal} from '../../confirmation/confirmation.component';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {MatDialog} from '@angular/material/dialog';
import {NotificationService} from '../../shared/services/notification/notification.service';

@Component({
  selector: 'app-publish-campaign',
  imports: [
    MatCardActions,
    MatButton,
    TranslateModule
  ],
  templateUrl: './publish-campaign.component.html',
  standalone: true,
  styleUrl: './publish-campaign.component.scss'
})
export class PublishCampaignComponent {
  private stepper = inject(MatStepper);
  private errorHandler = inject(ErrorHandlerService);
  private campaignService = inject(CampaignService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  private campaignData!: CampaignModel;
  private dialog = inject(MatDialog);
  private _form_success: string = "app.form.success";

  constructor() {
    effect(() => {
      this.campaignData = this.campaignService.campaignSignal();
    });
  }

  async onCancel() {
    await this.router.navigate(['/campaigns']);
  }

  onPrevious() {
    this.stepper.previous();
  }

  publishCampaign() {
    if (this.campaignData.campaignId) {
      this.campaignData.published = true;
      openConfirmationModal(this.dialog, "app.campaign.publish")
        .subscribe(async (value) => {
          if (value) {
            this.loadingService.initLoadingCount();
            try {
              await this.campaignService.updateCampaign(this.campaignData);
              this.loadingService.decrementLoadingCount();
              this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
              await this.router.navigate(['/campaigns']);
            } catch (error: any) {
              this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
              this.errorHandler.handle(error);
            }
          }
        });
    }
  }
}
