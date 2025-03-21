import {Component, ErrorHandler, inject, OnInit} from '@angular/core';
import {AbstractControl, FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MessagesService} from '../../messages/messages.service';
import {CampaignService} from '../../shared/services/campaign/campaign.service';
import {subMonths} from 'date-fns';
import {CdkTextareaAutosize} from '@angular/cdk/text-field';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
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

@Component({
  selector: 'app-campaign-detail',
  imports: [
    CustomDateFnsModule,
    CdkTextareaAutosize,
    MatCard,
    MatCardTitle,
    MatCardHeader,
    ReactiveFormsModule,
    MatCardContent,
    MatFormField,
    MatInput,
    MatLabel,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatCardActions,
    MatButton
  ],
  templateUrl: './campaign-detail.component.html',
  standalone: true,
  styleUrl: './campaign-detail.component.scss'
})
export class CampaignDetailComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandler);
  private campaignService = inject(CampaignService);
  private messageService = inject(MessagesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  form = this.createForm();
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  private campaignData!: CampaignModel;

  ngOnInit(): void {
    this.getUserSessionData();
    this.campaignData = this.route.snapshot.data["campaign"];
    if (this.campaignData) {
      this.createdBy = this.campaignData.createdBy;
      this.populateForm(this.campaignData);
    }
  }

  get campaignId(){
    return this.form.controls.campaignId;
  }
  get name(){
    return this.form.controls.name;
  }
  get dateRanges(){
    return this.form.controls.dateRanges;
  }

  get startedOn(){
    return this.dateRanges.controls.startedOn;
  }
  get endedOn(){
    return this.dateRanges.controls.endedOn;
  }

  get description(){
    return this.form.controls.description;
  }

  async onCancel() {
    await this.router.navigate(['/campaigns']);
  }

  async save() {
    //this.errors = [];
    this.messageService.clearMessage();
    triggerValidation(this.form);
    if (this.form.valid) {
      try {
        const campaign = this.convertFormToModel();
        if (campaign.campaignId != null) {
          console.log("campaign", this.form.value);
          await this.campaignService.updateUser(campaign);
        } else {
          await this.campaignService.createCampaign(campaign);
        }
        await this.router.navigate(['/campaigns']);
      } catch (error) {
        console.log(error);
        this.messageService.showMessage(
          "Erreur lors de la création de la campagne.",
          "error"
        )
      }
    } else {
      this.messageService.showMessage(
        "Le formulaire est invalide. Veuillez corriger les champs en erreur.",
        "error"
      )
      //this.errors.unshift(new IFormGlobalError('error'));
    }
  }

    getErrors(control: AbstractControl): string[] {
    if (this.isNotValid(control) && control.errors) {
      return Object.keys(control.errors as Object).map((key:string) => 'Ce champ est obligatoire.');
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
      dateRanges: this.formBuilder.group({
        startedOn: this.formBuilder.control<Date | null>(subMonths(new Date().setHours(0, 0, 0, 0), 0), Validators.required),
        endedOn: this.formBuilder.control<Date | null>(null, ),
      },
        {validators: dateRangeValidator('startedOn', 'endedOn',null), updateOn: 'submit'}),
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
    if(json){
      const sessionModel =  JSON.parse(json) as SessionModel;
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

