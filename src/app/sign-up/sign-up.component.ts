import {Component, inject, signal} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatCard, MatCardContent, MatCardModule, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';

interface SignUp {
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
    MatCardTitle,
    ReactiveFormsModule,
    MatCardModule,
    MatIcon,
    MatTabGroup,
    MatTab,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButton,],
  templateUrl: './sign-up.component.html',
  standalone: true,
  styleUrl: './sign-up.component.scss'
})
export class SignUpComponent {
  private formBuilder = inject(FormBuilder);

  signUpForm: FormGroup<SignUp> = this.createActivateSignUpForm();

  hide = signal(true);
  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
  signUp() {

    const val = this.signUpForm.value;

  }

  private createActivateSignUpForm() {
    return this.formBuilder.group<SignUp>({
      mainMobilePhone: this.formBuilder.control(null),
      cni: this.formBuilder.control(null),
      newPassword: this.formBuilder.control(null),
      confirmPassword: this.formBuilder.control(null),
    });
  }

}
