import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {UserModel} from '../../../models/user/user.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  http = inject(HttpClient);

  async getUserById(userId: string): Promise<UserModel> {
    const user$ = this.http.get<UserModel>(
      `${environment.apiRoot}/users/${userId}`);
    return  await firstValueFrom(user$);
  }

}
