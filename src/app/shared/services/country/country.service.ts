import {inject, Injectable, signal} from '@angular/core';
import {LoginModel} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom} from 'rxjs';
import {CountryModel} from '../../../models/country/country.model';
import {HttpClient} from '@angular/common/http';
import {Contact} from '../../../models/contact.model';
import {Address} from '../../../models/address.model';
import {RegionModel} from '../../../models/country/region.model';

@Injectable({
  providedIn: 'root'
})
export class CountryService {
  private http = inject(HttpClient);
  private contactData: Contact | null = null;
  private addressData: Address | null = null;

  constructor() {}

  async getCountryData(countryCode: string) : Promise<CountryModel> {
    const url = `${environment.apiRoot}/country/${countryCode}`;
    const country$ = this.http.get<CountryModel>(url);
    return firstValueFrom(country$);
  }
  setContact(contact: Contact | null) : void {
    this.contactData = contact;
  }
  setAddress(address: Address | null) : void {
    this.addressData = address;
  }
  getContact(): Contact | null {
    return this.contactData;
  }
  getAddress(): Address | null {
    return this.addressData;
  }

}
