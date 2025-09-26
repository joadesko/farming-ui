import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {firstValueFrom} from 'rxjs';
import {environment} from '../../../../environments/environment';
import {CompanyModel} from '../../../models/company/company.model';
import {FertilizerType} from '../../../models/fertilizer-type/fertilizer-type.model';

@Injectable({
  providedIn: 'root'
})
export class FertilizerTypeService {

  http = inject(HttpClient);

  async retrieveAllFertilizerTypes(): Promise<FertilizerType[]> {
    const fertilizerTypes$ = this.http.get<FertilizerType[]>(
      `${environment.apiRoot}/fertilizer-types`);
    return await firstValueFrom(fertilizerTypes$);
  }
}
