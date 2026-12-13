import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {CustomDateFnsModule} from '../../../shared/material/custom-date-fns.module';

import {MatIconModule} from '@angular/material/icon';
import {MatButton} from '@angular/material/button';
import {triggerValidation} from '../../../shared/utils/formUtils';
import {Contact} from '../../../models/contact.model';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {
  LoadingContainerComponent
} from '../../../shared/loading-container/loading-container/loading-container.component';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../../shared/form-global-errors/form-global-errors.component';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {Observable, Subscription} from 'rxjs';
import {LoadingStatusEnum} from '../../../shared/enum/loadingStatus.enum';
import {ErrorHandlerService} from '../../../shared/services/errorHandler/errorHandler.service';
import {TranslateModule} from '@ngx-translate/core';
import {NotificationService} from '../../../shared/services/notification/notification.service';
import {NotificationEnum} from '../../../shared/enum/notification.enum';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {AgentTypeModel} from '../../../models/agent/agent-type.model';
import {MatOption} from '@angular/material/autocomplete';
import {FormControlErrorsComponent} from '../../../shared/form-control-errors/form-control-errors.component';
import {MatSelect} from '@angular/material/select';
import {openConfirmationModal} from '../../../confirmation/confirmation.component';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogConfig,
  MatDialogContent,
  MatDialogRef
} from '@angular/material/dialog';
import {DirectionAgentModel} from '../../../models/direction/direction-agent.model';
import {DirectionAgentService} from '../../../shared/services/direction/direction-agent.service';
import {AgentTypeService} from '../../../shared/services/agent-type/agent-type.service';
import {AccountService} from '../../../shared/services/account/account.service';

@Component({
  selector: 'app-direction-agent-detail',
  imports: [
    CustomDateFnsModule,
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
    MatButton,
    LoadingContainerComponent,
    FormGlobalErrorsComponent,
    TranslateModule,
    NgxMaskDirective,
    MatOption,
    FormControlErrorsComponent,
    MatSelect,
    MatDialogActions,
    MatDialogContent
  ],
  templateUrl: './direction-agent-detail.component.html',
  standalone: true,
  styleUrl: './direction-agent-detail.component.scss',
  providers: [provideNgxMask()]
})
export class DirectionAgentDetailComponent implements OnInit, OnDestroy {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandlerService);
  private directionAgentService = inject(DirectionAgentService);
  private accountService = inject(AccountService);
  private agentTypeService = inject(AgentTypeService);
  private loadingService = inject(LoadingService);
  private notificationService = inject(NotificationService);
  form = this.createForm();
  private subscription: Subscription[] = [];
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  private loadedAgent: DirectionAgentModel | null = null;
  agentUnavailable = false;
  agentTypes: AgentTypeModel[] = [];
  errors: IFormGlobalError[] = [];
  showDisableUserAccount = false;
  private dialog = inject(MatDialog);
  private  handle_account_confirmation: string = "app.agent.form.disableUserAccount";
  handleUserAccount = "app.agent.form.action.button.enableUserAccount";


  private _prefix: string = "app.form.errors.";
  private _form_success: string = "app.form.success";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  data = inject<DirectionAgentModel>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<DirectionAgentDetailComponent>>(MatDialogRef);

  ngOnInit(): void {
    this.getUserSessionData();
    if (this.data.userId) {
      this.agentUnavailable = true;
      this.directionAgentService.retrieveDirectionAgent(this.data.directionId, this.data.userId).then(
        (directionAgentModel: DirectionAgentModel) => {
          this.loadedAgent = directionAgentModel;
          this.agentUnavailable = false;
          if (this.data.accountLocked != null) {
            this.showDisableUserAccount = true;
            this.handleUserAccount = this.data.accountLocked
              ? "app.agent.form.action.button.enableUserAccount"
              : "app.agent.form.action.button.disableUserAccount";
          }
          this.populateForm(directionAgentModel);
        }
      ).catch(error => this.errorHandler.handle(error));
    }
    this.loadAgentServices().then(value => {
      this.agentTypes = value;
    });
  }

  ngOnDestroy(): void {
    this.subscription.forEach(subscription => subscription.unsubscribe());
  }

  get userId() {
    return this.form.controls.userId;
  }

  get firstName() {
    return this.form.controls.firstName;
  }

  get lastName() {
    return this.form.controls.lastName;
  }

  get dateOfBirth() {
    return this.form.controls.dateOfBirth;
  }

  get placeOfBirth() {
    return this.form.controls.placeOfBirth;
  }

  get cni() {
    return this.form.controls.cni;
  }

  get mainMobilePhone() {
    return this.form.controls.mainMobilePhone;
  }

  get agentType() {
    return this.form.controls.agentType;
  }

   onCancel() {
    this.dialogRef.close();
  }

  async save(){
    if (this.agentUnavailable) {
      return;
    }
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const agent = this.convertFormToModel();
        agent.directionId = this.data.directionId;
        if (agent.userId != null) {
          await this.directionAgentService.updateDirectionAgent(agent);
          this.loadingService.decrementLoadingCount();
        } else {
          await this.directionAgentService.createDirectionAgent(agent);
          this.loadingService.decrementLoadingCount();
        }
        this.dialogRef.close(true);
      } catch (error : any)  {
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
    }
  }

  updateUserAccount() {
    if (this.data.accountLocked) {
      this.handle_account_confirmation = "app.agent.form.enableUserAccount";
    } else {
      this.handle_account_confirmation = "app.agent.form.disableUserAccount";
    }
    openConfirmationModal(this.dialog, this.handle_account_confirmation)
      .subscribe(async (value) => {
        if (value) {
          let accountLocked = !this.data.accountLocked;
          let userId = this.data.userId;
          this.loadingService.initLoadingCount();
          try {
            await this.accountService.updateAccount({userId, accountLocked})
            this.loadingService.decrementLoadingCount();
            this.notificationService.sendNotification(this._form_success, NotificationEnum.SUCCESS);
            this.dialogRef.close(true);
          } catch (error: any) {
              this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
              this.errorHandler.handle(error);
          }
        }
      });
  }

  onInputUppercase() {
    const value = this.cni.value;
    if (value) {
      this.cni.setValue(value.toUpperCase(), {emitEvent: false});
    }
  }

  private createForm() {
    return this.formBuilder.group({
      agentType: this.formBuilder.control<number | null>(null),
      userId: this.formBuilder.control<string | null>(null),
      firstName: this.formBuilder.control<string | null>(null),
      lastName: this.formBuilder.control<string | null>(null),
      dateOfBirth: this.formBuilder.control<Date | null>(null),
      placeOfBirth: this.formBuilder.control<string | null>(null),
      cni: this.formBuilder.control<string | null>(null),
      mainMobilePhone: this.formBuilder.control<string | null>(null),
    });
  }

  private async loadAgentServices() {
    this.loadingService.initLoadingCount();
    try {
      const agentServicesData = await this.agentTypeService.retrieveAgentTypes();
      this.loadingService.decrementLoadingCount();
      return agentServicesData;
    } catch (error) {
      this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
      this.errorHandler.handle(error);
      return [];
    }
  }

  private setValidators() {
    this.firstName.setValidators(Validators.required);
    this.lastName.setValidators(Validators.required);
    this.cni.setValidators(Validators.required);
    this.mainMobilePhone.setValidators(Validators.required);
    this.agentType.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private convertFormToModel() {
    const agent = new DirectionAgentModel(
      null,
      this.agentType.value,
      this.userId.value,
      this.firstName.value,
      this.lastName.value,
      this.cni.value,
      this.buildContactData(),
      this.createdBy,
      this.updatedBy,
    );
    agent.address = this.loadedAgent?.address ?? null;
    agent.dateOfBirth = this.loadedAgent?.dateOfBirth ?? null;
    agent.placeOfBirth = this.loadedAgent?.placeOfBirth ?? null;
    return agent;
  }

  private buildContactData() {
    const contact: Contact = Object.assign(new Contact(), this.loadedAgent?.contact);
    contact.mainMobilePhone = this.mainMobilePhone.value;
    return contact;
  }

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
    }
  }

  private populateForm(agentData: DirectionAgentModel) {
    this.userId.setValue(agentData.userId);
    this.firstName.setValue(agentData.firstName);
    this.lastName.setValue(agentData.lastName);
    this.dateOfBirth.setValue(agentData.dateOfBirth);
    this.placeOfBirth.setValue(agentData.placeOfBirth);
    this.cni.setValue(agentData.cni);
    if (agentData.contact) {
      this.mainMobilePhone.setValue(agentData.contact.mainMobilePhone);
    }
    this.agentType.setValue(agentData.agentTypeId);
  }

}

export function openDirectionAgentDetailModal(dialog: MatDialog, data: DirectionAgentModel | null) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.data = data;
  config.width = '700px';
  const dialogRef = dialog.open(DirectionAgentDetailComponent, config);
  return dialogRef.afterClosed();
}
