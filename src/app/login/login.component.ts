import {Component, inject, signal} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {MatCard, MatCardContent, MatCardModule} from '@angular/material/card';
import {MatFormField, MatFormFieldModule} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatButton, MatIconButton} from '@angular/material/button';
import {LoginModel} from '../models/account/login.model';
import {AccountService} from '../shared/services/account/account.service';
import {Router} from '@angular/router';
import {TranslateModule} from '@ngx-translate/core';
import {FormGlobalErrorsComponent, IFormGlobalError} from '../shared/form-global-errors/form-global-errors.component';
import {LoadingContainerComponent} from '../shared/loading-container/loading-container/loading-container.component';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../shared/enum/loadingStatus.enum';
import {LoadingService} from '../shared/services/loading/loading.service';
import {triggerValidation} from '../shared/utils/formUtils';
import {ErrorHandlerService} from '../shared/services/errorHandler/errorHandler.service';
import {NgxMaskDirective, provideNgxMask} from "ngx-mask";
import {ProfileEnum} from '../models/enums/profile.enum';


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
    TranslateModule,
    FormGlobalErrorsComponent,
    LoadingContainerComponent,
    NgxMaskDirective,
    MatIconButton
  ],
  templateUrl: './login.component.html',
  standalone: true,
  styleUrl: './login.component.scss',
  providers: [provideNgxMask()]
})
export class LoginComponent {
  private formBuilder = inject(FormBuilder);
  private accountService = inject(AccountService);
  private errorHandler = inject(ErrorHandlerService);
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  private  _prefix: string = "app.account.login.form.errors.";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  errors: IFormGlobalError[] = [];
  loginForm: FormGroup<Login> = this.createLoginForm();


  async login() {
    this.errors = [];
    this.setValidators();
    if (this.loginForm.valid) {
      this.loadingService.initLoadingCount();
      try {
        const login = this.loginForm.value as LoginModel;
        const session = await this.accountService.login(login);
        const directionProfiles: string[] = [ProfileEnum.DIRECTION_SUPER_ADMIN, ProfileEnum.DIRECTION_ADMIN, ProfileEnum.DIRECTION_USER];
        const sddrProfiles: string[] = [ProfileEnum.SDDR_SUPER_ADMIN, ProfileEnum.SDDR_ADMIN, ProfileEnum.SDDR_USER];
        const destination = directionProfiles.includes(session.profileCode) ? '/direction'
          : sddrProfiles.includes(session.profileCode) ? '/sddr' : '/';
        await this.router.navigate([destination]);
      }catch (error : any)  {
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

  hide = signal(true);
  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }

  get username() {
    return this.loginForm.controls.username;
  }
  get password() {
    return this.loginForm.controls.password;
  }

  private createLoginForm() {
    return this.formBuilder.group<Login>({
      username: this.formBuilder.control(null),
      password: this.formBuilder.control(null),
    });
  }
  private setValidators() {
    this.username.setValidators(Validators.required);
    this.password.setValidators(Validators.required);
    triggerValidation(this.loginForm);
  }

  async onCancel() {
    await this.router.navigate(['/home']);
  }
}

