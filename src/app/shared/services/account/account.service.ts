import {computed, effect, inject, Injectable, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';

import {Router} from '@angular/router';

import {firstValueFrom} from 'rxjs';
import {environment} from '../../../../environments/environment';
import {SessionModel} from '../../../models/account/session.model';
import {LoginModel, USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SignUpModel} from '../../../models/account/sign-up.model';
import {ChangePasswordModel} from '../../../models/account/changePassword.model';
import {AccountModel} from '../../../models/account/account.model';


@Injectable({
  providedIn: 'root'
})
export class AccountService {
  http = inject(HttpClient);
  router = inject(Router);
  #sessionSignal = signal<SessionModel | null>(null);
  session = this.#sessionSignal.asReadonly();
  isLoggedIn = computed(() => !!this.session());

  constructor() {
    this.loadUserFromStorage();
    effect(() => {
      const session = this.session();
      if (session) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session));
      }
    });
  }

  async login(loginData: LoginModel): Promise<SessionModel> {
    const login$ = this.http.post<LoginModel>(`${environment.apiRoot}/login`, loginData);
    const response = await firstValueFrom(login$) as object;
    // @ts-ignore
    const accessToken = response.accessToken;
    // @ts-ignore
    const tokenType = response.type;
    // @ts-ignore
    const userId = response.userProfile.user.userId;
    // @ts-ignore
    const grant = response.userProfile.grantedAuthorities;
    // @ts-ignore
    const profileCode = response.userProfile.profile.profileCode;
    const session = {accessToken, userId, profileCode, grant, tokenType};
    this.#sessionSignal.set(session)
    return session;
  }


  async logout() {
    localStorage.removeItem(USER_STORAGE_KEY);
    this.#sessionSignal.set(null);
    await this.router.navigateByUrl('/home');
  }

  async signUp(signupData: SignUpModel): Promise<void> {
    const signUp$ = this.http.post<SignUpModel>(`${environment.apiRoot}/sign-up`, signupData);
    await firstValueFrom(signUp$);
  }

  async changePassword(changePasswordData: ChangePasswordModel): Promise<void> {
    const changePassword$ = this.http.put<ChangePasswordModel>(`${environment.apiRoot}/account/new-password`, changePasswordData);
    await firstValueFrom(changePassword$);
  }

  async updateAccount(accountModel: AccountModel): Promise<void> {
    const account$ = this.http.put<ChangePasswordModel>(`${environment.apiRoot}/account/${accountModel.userId}`, accountModel);
    await firstValueFrom(account$);
  }

  loadUserFromStorage() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if (json) {
      const user = JSON.parse(json);
      this.#sessionSignal.set(user);
    }
  }
}
