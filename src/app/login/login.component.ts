import {Component, inject, signal} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatCard, MatCardContent, MatCardModule, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {MatInputModule} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {LoginModel} from '../models/account/login.model';
import {MessagesService} from '../messages/messages.service';
import {AccountService} from '../shared/services/account/account.service';
import {Router} from '@angular/router';


type Login = {
  username: FormControl<string | null>;
  password: FormControl<string | null>;
}

@Component({
  selector: 'app-login',
  imports: [
    MatCardContent,
    MatFormField,
    MatCard,
    ReactiveFormsModule,
    MatCardModule,
    MatIcon,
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
  messageService = inject(MessagesService);
  accountService = inject(AccountService);
  private router = inject(Router);


  loginForm: FormGroup<Login> = this.createLoginForm();


  async login() {
    try {
      const login = this.loginForm.value as LoginModel;
      if (!login.username || !login.password) {
        this.messageService.showMessage(
          "Enter an email and password",
          "error"
        )
        return;
      }
      await this.accountService.login(login);
      await this.router.navigate(['/profile']);
    } catch (error) {
      console.log(error);
      this.messageService.showMessage(
        "Login failed, please try again.",
        "error"
      )
    }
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

  async onCancel() {
    await this.router.navigate(['/home']);
  }
}

