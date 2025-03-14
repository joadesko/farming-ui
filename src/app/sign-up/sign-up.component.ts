import {Component, inject, output, signal} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatCard, MatCardContent, MatCardModule} from '@angular/material/card';
import {MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {MessagesService} from '../messages/messages.service';
import {triggerValidation} from '../shared/utils/formUtils';
import {AccountService} from '../shared/services/account/account.service';
import {SignUpModel} from '../models/account/sign-up.model';
import {Router} from '@angular/router';

type SignUp = {
  mainMobilePhone: FormControl<string | null>;
  cni: FormControl<string | null>;
  newPassword: FormControl<string | null>;
  confirmPassword: FormControl<string | null>;
}

@Component({
  selector: 'app-sign-up',
  imports: [    MatCardContent,
    MatFormField,
    MatCard,
    ReactiveFormsModule,
    MatCardModule,
    MatIcon,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButton
  ],
  templateUrl: './sign-up.component.html',
  standalone: true,
  styleUrl: './sign-up.component.scss'
})
export class SignUpComponent {
  private formBuilder = inject(FormBuilder);
  private messageService = inject(MessagesService);
  private router = inject(Router);

  accountService = inject(AccountService);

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

 async signUp() {
    this.setValidators();
    if (this.signUpForm.valid) {
      if ( this.newPassword.value !== this.confirmPassword.value) {
        this.messageService.showMessage(
          "Mot de passe n'est pas identique",
          "error"
        );
      } else {
        try {
          const signUp: SignUpModel = this.signUpForm.value as SignUpModel;
          await this.accountService.signUp(signUp);
          await this.router.navigate(['/']);

        } catch (error) {
          console.log(error);
          this.messageService.showMessage(
            "Échec d'activation de compte",
            "error"
          )
        }
      }
    } else {
      this.messageService.showMessage(
        "Formulaire invalide",
        "error"
      )
    }

    const val = this.signUpForm.value;

  }


  onCancel() {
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
