import {Component, inject} from '@angular/core';
import {AbstractControl, FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogConfig,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {MatButton} from '@angular/material/button';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatError, MatFormField, MatLabel} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {TranslatePipe} from '@ngx-translate/core';
import {triggerValidation} from '../../shared/utils/formUtils';

@Component({
  selector: 'app-reject-reason',
  imports: [
    MatButton,
    MatCard,
    MatCardActions,
    MatCardContent,
    MatCardHeader,
    MatCardTitle,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
    TranslatePipe
  ],
  templateUrl: './reject-reason.component.html',
  standalone: true,
  styleUrl: './reject-reason.component.scss'
})
export class RejectReasonComponent {
  private formBuilder = inject(FormBuilder);
  data = inject<string>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<RejectReasonComponent>>(MatDialogRef);
  errors: IFormGlobalError[] = [];
  form = this.createChangePasswordForm();

  get reason() {
    return this.form.controls.reason;
  }

  onCancel() {
    this.dialogRef.close();
  }

  onValidate() {
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.dialogRef.close(this.reason.value);
    } else {
      this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
    }
  }
  private createChangePasswordForm() {
    return this.formBuilder.group({
      reason: this.formBuilder.control<string | null>(null),
    });
  }
  private setValidators() {
    this.reason.setValidators([Validators.required]);
    triggerValidation(this.form);
  }
}

export function openSubmissionRejectModal(dialog: MatDialog) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.minHeight= '100px'
  config.minWidth = '500px'
  const dialogRef = dialog.open(RejectReasonComponent, config);
  return dialogRef.afterClosed();
}
