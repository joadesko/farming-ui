import {inject, Injectable} from '@angular/core';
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

  async getCountryData(countryCode: string) : Promise<CountryModel> {
    const url = `${environment.apiRoot}/country/${countryCode}`;
    const country$ = this.http.get<CountryModel>(url);
    return firstValueFrom(country$);
  }

  async getRegionsData() : Promise<RegionModel[]> {
    const url = `${environment.apiRoot}/regions`;
    const regions$ = this.http.get<RegionModel[]>(url);
    return firstValueFrom(regions$);
  }

}
