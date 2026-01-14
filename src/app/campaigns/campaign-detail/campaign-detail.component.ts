import {Component, inject, OnInit} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {CampaignService} from '../../shared/services/campaign/campaign.service';
import {subMonths} from 'date-fns';
import {CdkTextareaAutosize} from '@angular/cdk/text-field';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatCardActions, MatCardContent} from '@angular/material/card';
import {MatButton} from '@angular/material/button';
import {dateRangeValidator} from '../../shared/validator/dateRangeValidator';
import {triggerValidation} from '../../shared/utils/formUtils';
import {CampaignModel} from '../../models/campaign/campaign.model';
import {USER_STORAGE_KEY} from '../../models/account/login.model';
import {SessionModel} from '../../models/account/session.model';
import {ActivatedRoute, Router} from '@angular/router';
import {MatInput, MatInputModule} from '@angular/material/input';
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';
import {MatIconModule} from '@angular/material/icon';
import {TranslateModule} from '@ngx-translate/core';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {MatStepper} from '@angular/material/stepper';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';

@Component({
  selector: 'app-campaign-detail',
  imports: [
    CustomDateFnsModule,
    CdkTextareaAutosize,
    ReactiveFormsModule,
    MatCardContent,
    MatFormField,
    MatInput,
    MatLabel,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatCardActions,
    MatButton,
    TranslateModule,
    FormGlobalErrorsComponent,
    LoadingContainerComponent,
    FormControlErrorsComponent
  ],
  templateUrl: './campaign-detail.component.html',
  standalone: true,
  styleUrl: './campaign-detail.component.scss',

})
export class CampaignDetailComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private formGroupDirective = inject(FormGroupDirective);
  private stepper = inject(MatStepper);
  private errorHandler = inject(ErrorHandlerService);
  private campaignService = inject(CampaignService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  campaignForm = this.createForm();

  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  private campaignPublished: boolean | null = null;
  private campaignData!: CampaignModel;
  private readonly _prefix: string = "app.campaign.form.errors.";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  errors: IFormGlobalError[] = [];


  ngOnInit(): void {
    this.getUserSessionData();
    this.formGroupDirective.form.addControl('campaignForm', this.campaignForm);
    this.campaignData = this.route.snapshot.data["campaign"];
    if (this.campaignData) {
      this.campaignService.campaignSignal.set(this.campaignData);
      this.createdBy = this.campaignData.createdBy;
      this.populateForm(this.campaignData);
      if (this.campaignData.published) {
        this.campaignPublished = this.campaignData.published;
        this.campaignForm.disable();
      }
    }
  }

  get campaignId() {
    return this.campaignForm.controls.campaignId;
  }

  get name() {
    return this.campaignForm.controls.name;
  }

  get dateRanges() {
    return this.campaignForm.controls.dateRanges;
  }

  get startedOn() {
    return this.dateRanges.controls.startedOn;
  }

  get endedOn() {
    return this.dateRanges.controls.endedOn;
  }

  get description() {
    return this.campaignForm.controls.description;
  }

  async onCancel() {
    await this.router.navigate(['/campaigns']);
  }

  async saveCampaign() {
    if (this.campaignPublished) {
      this.stepper.next();
    } else {
      this.errors = [];
      triggerValidation(this.campaignForm);
      if (this.campaignForm.valid) {
        this.loadingService.initLoadingCount();
        try {
          const campaign = this.convertFormToModel();
          if (campaign.campaignId != null) {
            await this.campaignService.updateCampaign(campaign);
          } else {
            this.campaignService.createCampaign(campaign).then(value => {
              this.campaignService.campaignSignal.set(value);
            });
          }
          this.loadingService.decrementLoadingCount();
          this.stepper.next();
        } catch (error: any) {
          if (error.error?.errorCode) {
            this.loadingService.decrementLoadingCount();
            this.errors.push(new IFormGlobalError(this._prefix + error.error.errorCode));
          } else {
            this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
            this.errorHandler.handle(error);
          }
        }
      } else {
        this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
        this.getErrors(this.dateRanges).forEach((error) => this.errors.push(new IFormGlobalError(error)));
      }
    }

  }

  getErrors(control: AbstractControl): string[] {
    if (this.isNotValid(control) && control.errors) {
      return Object.keys(control.errors as Object).map((key: string) => this._prefix + key);
    }
    return [];
  }

  isNotValid(control: AbstractControl) {
    return !control.valid && control.touched;
  }

  private createForm() {
    return this.formBuilder.group({
      campaignId: this.formBuilder.control<number | null>(null),
      name: this.formBuilder.control<string | null>(null, Validators.required),
      dateRanges: this.formBuilder.group(
        {
          startedOn: this.formBuilder.control<Date | null>(subMonths(new Date().setHours(0, 0, 0, 0), 0), Validators.required),
          endedOn: this.formBuilder.control<Date | null>(null),
        },
        {validators: dateRangeValidator('startedOn', 'endedOn', null, true), updateOn: 'submit'}
      ),
      description: this.formBuilder.control<string | null>(null),
    });
  }

  private convertFormToModel() {
    return new CampaignModel(
      this.campaignId.value,
      this.name.value,
      this.description.value,
      this.startedOn.value,
      this.endedOn.value,
      this.createdBy,
      this.updatedBy,
    );
  }

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
    }
  }

  private populateForm(campaignModel: CampaignModel) {
    this.campaignId.setValue(campaignModel.campaignId);
    this.name.setValue(campaignModel.name);
    this.description.setValue(campaignModel.description);
    this.startedOn.setValue(campaignModel.startedOn);
    this.endedOn.setValue(campaignModel.endedOn);
  }
}

