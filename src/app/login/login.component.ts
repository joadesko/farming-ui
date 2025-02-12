import {Component, inject, signal} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatCard, MatCardContent, MatCardModule, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';


interface Login {
  username: FormControl<string | null>;
  password: FormControl<string | null>;
}

@Component({
  selector: 'app-login',
  imports: [
    MatCardContent,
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
    MatButton,
  ],
  templateUrl: './login.component.html',
  standalone: true,
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private formBuilder = inject(FormBuilder);

  loginForm: FormGroup<Login> = this.createLoginForm();


  login() {

    const val = this.loginForm.value;
    console.log(val);

  }

  onSelectTab($event: number) {
    alert($event)
  }
  hide = signal(true);
  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  private createLoginForm() {
    return this.formBuilder.group<Login>({
      username: this.formBuilder.control(null),
      password: this.formBuilder.control(null),
    });
  }



}

