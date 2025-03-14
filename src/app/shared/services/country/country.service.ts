import {inject, Injectable, signal} from '@angular/core';
import {LoginModel} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom} from 'rxjs';
import {CountryModel} from '../../../models/country/country.model';
import {HttpClient} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CountryService {
  http = inject(HttpClient);

  constructor() {}

  async getCountryData(countryCode: string) : Promise<CountryModel> {
    const url = `${environment.apiRoot}/country/${countryCode}`;
    const country$ = this.http.get<CountryModel>(url);
    return firstValueFrom(country$);

  }
}
