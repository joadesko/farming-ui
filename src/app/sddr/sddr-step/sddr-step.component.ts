import {Component, inject} from '@angular/core';
import {MatStep, MatStepLabel, MatStepper} from '@angular/material/stepper';
import {MatCard} from '@angular/material/card';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {TranslateModule} from '@ngx-translate/core';
import {SddrDetailComponent} from '../sddr-detail/sddr-detail.component';
import {SddrAdminComponent} from '../sddr-admin/sddr-admin.component';

@Component({
  selector: 'app-campaign-step',
  imports: [
    MatStep,
    ReactiveFormsModule,
    MatStepper,
    MatCard,
    MatStepLabel,
    TranslateModule,
    SddrDetailComponent,
    SddrAdminComponent,
  ],
  templateUrl: './sddr-step.component.html',
  standalone: true,
  styleUrl: './sddr-step.component.scss'
})
export class SddrStepComponent {
  private formBuilder = inject(FormBuilder);
  stepsForm = this.formBuilder.group({});
}
