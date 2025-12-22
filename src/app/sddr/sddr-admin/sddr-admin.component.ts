import {Component, inject, OnInit} from '@angular/core';
import {Observable} from 'rxjs';
import {TranslateModule} from '@ngx-translate/core';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {FormBuilder, FormGroupDirective, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {MatIconModule} from '@angular/material/icon';
import {MatButton} from '@angular/material/button';

import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogConfig,
  MatDialogContent,
  MatDialogRef
} from '@angular/material/dialog';

import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {MatListOption, MatSelectionList} from '@angular/material/list';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {DirectionUserService} from '../../shared/services/direction/direction-user.service';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {triggerValidation} from '../../shared/utils/formUtils';
import {SddrUserModel} from '../../models/sddr/sddr-user.model';
import {SddrModel} from '../../models/sddr/sddr-model';
import {ActivatedRoute, Router} from '@angular/router';
import {SddrService} from '../../shared/services/sddr/sddr.service';
import {SddrUserService} from '../../shared/services/sddr/sddr-user.service';
import {USER_STORAGE_KEY} from '../../models/account/login.model';
import {SessionModel} from '../../models/account/session.model';
import {Contact} from '../../models/contact.model';
import {MatStepper} from '@angular/material/stepper';


@Component({
  selector: 'app-sddr-admin',
  imports: [
    CustomDateFnsModule,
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
    FormControlErrorsComponent
  ],
  templateUrl: './sddr-admin.component.html',
  standalone: true,
  styleUrl: './sddr-admin.component.scss',
  providers: [provideNgxMask()]
})
export class SddrAdminComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private formGroupDirective = inject(FormGroupDirective);
  private errorHandler = inject(ErrorHandlerService);
  private sddrUserService = inject(SddrUserService);
  private loadingService = inject(LoadingService);
  private router = inject(Router);
  form = this.createForm();
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  errors: IFormGlobalError[] = [];
  private _prefix: string = "app.form.errors.";
  private route = inject(ActivatedRoute);
  private sddrData!: SddrModel;
  private routeDataName = "sddrData";
  private stepper = inject(MatStepper);
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();


  ngOnInit(): void {
    this.getUserSessionData();
    this.formGroupDirective.form.addControl('sddrAdminUserform', this.form);
    this.sddrData = this.route.snapshot.data[this.routeDataName];
    if (this.sddrData.id) {
      this.sddrUserService.retrieveSddrAdminUser(this.sddrData.id).then(
        value => this.populateForm(value))
    }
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

  get cni() {
    return this.form.controls.cni;
  }

  get mainMobilePhone() {
    return this.form.controls.mainMobilePhone;
  }

  async onCancel() {
    await this.router.navigate(['/sddrs']);
  }
  onPrevious() {
    this.stepper.previous();
  }

  async save() {
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const sddrAdminUser = this.convertFormToModel();
        if (sddrAdminUser.userId != null) {
          await this.sddrUserService.updateSddrSuperAdminUser(sddrAdminUser);
          this.loadingService.decrementLoadingCount();
        } else {
          await this.sddrUserService.createSddrSuperAdminUser(sddrAdminUser);
          this.loadingService.decrementLoadingCount();
        }
        await this.router.navigate(['/sddrs']);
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
    }
  }

  onInputUppercase() {
    const value = this.cni.value;
    if (value) {
      this.cni.setValue(value.toUpperCase(), {emitEvent: false});
    }
  }

  private createForm() {
    return this.formBuilder.group({
      userId: this.formBuilder.control<string | null>(null),
      firstName: this.formBuilder.control<string | null>(null),
      lastName: this.formBuilder.control<string | null>(null),
      cni: this.formBuilder.control<string | null>(null),
      mainMobilePhone: this.formBuilder.control<string | null>(null)
    });
  }

  private setValidators() {
    this.firstName.setValidators(Validators.required);
    this.lastName.setValidators(Validators.required);
    this.cni.setValidators(Validators.required);
    this.mainMobilePhone.setValidators(Validators.required);
    this.mainMobilePhone.setValidators(Validators.required);
    triggerValidation(this.form);
  }

  private convertFormToModel() {
    return new SddrUserModel(
      this.sddrData.id,
      this.userId.value,
      this.firstName.value,
      this.lastName.value,
      this.cni.value,
      this.buildContactData(),
      this.createdBy,
      this.updatedBy,
    );
  }

  private buildContactData() {
    const contact: Contact = new Contact();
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

  private populateForm(sddrAdminUSer: SddrUserModel) {
    this.userId.setValue(sddrAdminUSer.userId);
    this.firstName.setValue(sddrAdminUSer.firstName);
    this.lastName.setValue(sddrAdminUSer.lastName);
    this.cni.setValue(sddrAdminUSer.cni);
    if (sddrAdminUSer.contact) {
      this.mainMobilePhone.setValue(sddrAdminUSer.contact.mainMobilePhone);
    }

  }

}
