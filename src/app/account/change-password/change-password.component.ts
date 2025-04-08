import {Component, inject, signal} from '@angular/core';
import {FormBuilder, FormControl, FormsModule, NgForm, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {AccountService} from '../../shared/services/account/account.service';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatCard, MatCardModule} from '@angular/material/card';
import {MatButton, MatIconButton} from '@angular/material/button';
import {TranslateModule} from '@ngx-translate/core';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {triggerValidation} from '../../shared/utils/formUtils';
import {ChangePasswordModel} from '../../models/account/changePassword.model';
import {
  MAT_DIALOG_DATA,
  MatDialog, MatDialogActions,
  MatDialogConfig,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';

type changePassword = {
  newPassword: FormControl<string | null>;
  confirmPassword: FormControl<string | null>;
}

@Component({
  selector: 'app-change-password',
  imports: [
    MatFormField,
    MatCard,
    ReactiveFormsModule,
    MatCardModule,
    MatIcon,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButton,
    TranslateModule,
    FormGlobalErrorsComponent,
    LoadingContainerComponent,
    MatDialogTitle,
    MatDialogContent,
    MatIconButton,
    MatDialogActions
  ],
  templateUrl: './change-password.component.html',
  standalone: true,
  styleUrl: './change-password.component.scss',
  providers: [LoadingService]

})
export class ChangePasswordComponent {
  private formBuilder = inject(FormBuilder);
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  private errorHandler = inject(ErrorHandlerService);
  private _prefix: string = "app.account.changePassword.form.errors.";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  accountService = inject(AccountService);
  data = inject<string>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<ChangePasswordComponent>>(MatDialogRef);
  errors: IFormGlobalError[] = [];
  form = this.createChangePasswordForm();


  get newPassword() {
    return this.form.controls.newPassword;
  }

  get confirmPassword() {
    return this.form.controls.confirmPassword;
  }

  hide = signal(true);

  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  async changePassword() {
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      if (this.newPassword.value !== this.confirmPassword.value) {
        this.errors.push(new IFormGlobalError(`${this._prefix}PASSWORD001`));
      } else {
        this.loadingService.initLoadingCount();
        try {
          const changePassword = {userId: this.data, password: this.newPassword.value} as ChangePasswordModel
          await this.accountService.changePassword(changePassword);
          this.dialogRef.close(true);
        } catch (error: any) {
          this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
          this.errorHandler.handle(error);
        }
      }
    } else {
      this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
    }
  }


  onCancel() {
    this.dialogRef.close();
  }

  private createChangePasswordForm() {
    return this.formBuilder.group({
      newPassword: this.formBuilder.control<string | null>(null),
      confirmPassword: this.formBuilder.control<string | null>(null),
    });
  }

  private setValidators() {
    this.newPassword.setValidators([Validators.required]);
    this.confirmPassword.setValidators([Validators.required]);
    triggerValidation(this.form);
  }
}
export function openChangePasswordModal(dialog: MatDialog, userId: string | null) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.data = userId ? userId : '';
  const dialogRef = dialog.open(ChangePasswordComponent, config);
  return dialogRef.afterClosed();
}
