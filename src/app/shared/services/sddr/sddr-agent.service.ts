import {HttpClient, HttpParams} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {environment} from '../../../../environments/environment';
import {AgentParamsModel} from '../../../models/agent/agent-params-model';
import {SddrAgentModel} from '../../../models/sddr/sddr-agent.model';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {firstValueFrom, map, Observable} from 'rxjs';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {DirectionAgentPageModel} from '../../../models/direction/direction-agent-page.model';
import {AgentPageModel} from '../../../models/agent/agent-page.model';
import {SddrAgentCriteriaModel} from '../../../models/sddr/sddr-agent-page.model';

@Injectable({providedIn: 'root'})
export class SddrAgentService {
  private http = inject(HttpClient);

  search(queryParams: AgentParamsModel, criteria: SddrAgentCriteriaModel): Observable<PageResponse<AgentPageModel>> {
    const url = `${environment.apiRoot}/sddrs/${criteria.sddrId}/agents`;
    return this.http
      .put<PageResponse<DirectionAgentPageModel>>(url, instanceToPlain(criteria), {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<DirectionAgentPageModel>) => {
          response.results = plainToInstance(DirectionAgentPageModel, response.results);
          return response;
        })
      )
  }

  async retrieve(sddrId: number | null, agentId: string): Promise<SddrAgentModel> {
    const user$ = this.http.get<SddrAgentModel>(
      `${environment.apiRoot}/sddrs/${sddrId}/agents/${encodeURIComponent(agentId)}`);
    return await firstValueFrom(user$);
  }

  save(agentModel: SddrAgentModel): Promise<SddrAgentModel>  {
    const url = `${environment.apiRoot}/sddrs/${agentModel.sddrId}/agents`;
    const agent$ =  agentModel.userId
      ? this.http.put<SddrAgentModel>(`${url}/${encodeURIComponent(agentModel.userId)}`, instanceToPlain(agentModel))
      : this.http.post<SddrAgentModel>(url, instanceToPlain(agentModel));
    return firstValueFrom(agent$);

  }
}
