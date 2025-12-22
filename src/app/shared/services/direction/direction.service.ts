import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {firstValueFrom} from 'rxjs';
import {DirectionModel} from '../../../models/direction/direction.model';

@Injectable({
  providedIn: 'root'
})
export class DirectionService {
  http = inject(HttpClient);

  async retrieveDirection(userId: string): Promise<DirectionModel> {
    const headers = new HttpHeaders({'userId': userId});
    const direction$ = this.http.get<DirectionModel>(
      `${environment.apiRoot}/direction`, {headers: headers});
    return await firstValueFrom(direction$);
  }

}
