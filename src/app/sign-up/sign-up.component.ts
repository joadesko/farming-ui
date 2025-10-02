import {Component, inject, output, signal} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatCard, MatCardContent, MatCardModule} from '@angular/material/card';
import {MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatButton, MatIconButton} from '@angular/material/button';
import {triggerValidation} from '../shared/utils/formUtils';
import {AccountService} from '../shared/services/account/account.service';
import {SignUpModel} from '../models/account/sign-up.model';
import {Router} from '@angular/router';
import {TranslateModule} from '@ngx-translate/core';
import {FormGlobalErrorsComponent, IFormGlobalError} from '../shared/form-global-errors/form-global-errors.component';
import {LoadingContainerComponent} from '../shared/loading-container/loading-container/loading-container.component';
import {LoadingService} from '../shared/services/loading/loading.service';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {NgxMaskDirective, provideNgxMask} from "ngx-mask";

type SignUp = {
  mainMobilePhone: FormControl<string | null>;
  cni: FormControl<string | null>;
  newPassword: FormControl<string | null>;
  confirmPassword: FormControl<string | null>;
}

@Component({
  selector: 'app-sign-up',
  imports: [MatCardContent,
    MatFormField,
    MatCard,
    ReactiveFormsModule,
    MatCardModule,
    MatIcon,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButton,
    TranslateModule, FormGlobalErrorsComponent, LoadingContainerComponent, NgxMaskDirective, MatIconButton
  ],
  templateUrl: './sign-up.component.html',
  standalone: true,
  styleUrl: './sign-up.component.scss',
  providers: [LoadingService, provideNgxMask()]
})
export class SignUpComponent {
  private formBuilder = inject(FormBuilder);
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  private errorHandler = inject(ErrorHandlerService);
  private  _prefix: string = "app.account.signUp.form.errors.";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  accountService = inject(AccountService);
  errors: IFormGlobalError[] = [];
  signUpForm: FormGroup<SignUp> = this.createActivateSignUpForm();
  changeTab = output<number>();

  hide = signal(true);
  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  get mainMobilePhone() {
    return this.signUpForm.controls.mainMobilePhone;
  }

  get cni() {
    return this.signUpForm.controls.cni;
  }
  get newPassword() {
    return this.signUpForm.controls.newPassword;
  }
  get confirmPassword() {
    return this.signUpForm.controls.confirmPassword;
  }
  onInputUppercase() {
    const value = this.cni.value;
    if (value) {
      this.cni.setValue(value.toUpperCase(), { emitEvent: false });
    }
  }

 async signUp() {
    this.errors = [];
    this.setValidators();
    if (this.signUpForm.valid) {
      if ( this.newPassword.value !== this.confirmPassword.value) {
        this.errors.push(new IFormGlobalError(`${this._prefix}ACCOUNT001`));
      } else {
        this.loadingService.initLoadingCount();
        try {
          const signUp: SignUpModel = this.signUpForm.value as SignUpModel;
          await this.accountService.signUp(signUp);
          this.loadingService.decrementLoadingCount();
          this.onCancel();
        }catch (error : any)  {
          if (error.error?.errorCode) {
            this.loadingService.decrementLoadingCount();
            this.errors.push(new IFormGlobalError(this._prefix + error.error.errorCode));
          } else {
            this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
            this.errorHandler.handle(error);
          }
        }
      }
    } else {
      this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
    }
  }


  onCancel() {
    this.errors = [];
    this.signUpForm = this.createActivateSignUpForm();
    this.changeTab.emit(0);
  }

  private createActivateSignUpForm() {
    return this.formBuilder.group<SignUp>({
      mainMobilePhone: this.formBuilder.control(null),
      cni: this.formBuilder.control(null),
      newPassword: this.formBuilder.control(null),
      confirmPassword: this.formBuilder.control(null),
    });
  }

  private setValidators() {
    this.mainMobilePhone.setValidators(Validators.required);
    this.cni.setValidators(Validators.required);
    this.newPassword.setValidators([Validators.required]);
    this.confirmPassword.setValidators([Validators.required]);
    triggerValidation(this.signUpForm);
  }

}
