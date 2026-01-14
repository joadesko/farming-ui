import {Component, inject} from '@angular/core';
import {MatStep, MatStepLabel, MatStepper} from '@angular/material/stepper';
import {MatCard} from '@angular/material/card';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {CampaignDetailComponent} from '../campaign-detail/campaign-detail.component';
import {
  CampaignGovernmentAllocationComponent
} from '../campaign-government-allocation/campaign-government-allocation.component';
import {TranslateModule} from '@ngx-translate/core';
import {PublishCampaignComponent} from '../publish-campaign/publish-campaign.component';

@Component({
  selector: 'app-campaign-step',
  imports: [
    MatStep,
    CampaignGovernmentAllocationComponent,
    ReactiveFormsModule,
    MatStepper,
    CampaignDetailComponent,
    MatCard,
    MatStepLabel,
    TranslateModule,
    PublishCampaignComponent,
  ],
  templateUrl: './campaign-step.component.html',
  standalone: true,
  styleUrl: './campaign-step.component.scss'
})
export class CampaignStepComponent {
  private formBuilder = inject(FormBuilder);
  stepsForm = this.formBuilder.group({});
}
