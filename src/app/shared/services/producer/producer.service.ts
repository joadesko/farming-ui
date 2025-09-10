import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {UserModel} from '../../../models/user/user.model';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {AgentParamsModel} from '../../../models/agent/agent-params-model';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {ProducerModel} from '../../../models/producer/producer.model';
import {InternalUserParamsModel} from '../../../models/internal-user/internal-user-params-model';
import {InternalUserModel} from '../../../models/internal-user/internal-user.model';
import {AgentModel} from '../../../models/agent/agent.model';
import {ProducerParamsModel} from '../../../models/producer/producer-params-model';
import {ProducerPageModel} from '../../../models/producer/producer-page.model';

@Injectable({
  providedIn: 'root'
})
export class ProducerService {
  http = inject(HttpClient);


  retrieveProducers(queryParams: ProducerParamsModel): Observable<PageResponse<ProducerPageModel>> {
    const url = `${environment.apiRoot}/producers`;
    return this.http
      .get<PageResponse<ProducerPageModel>>(url, {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<ProducerPageModel>) => {
          response.results = plainToInstance(ProducerPageModel, response.results);
          return response;
        })
      )

  }

}
