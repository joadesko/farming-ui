import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {AgentTypeModel} from '../../../models/agent/agent-type.model';
import {AgentParamsModel} from '../../../models/agent/agent-params-model';
import {AgentPageModel} from '../../../models/agent/agent-page.model';
import {
  DirectionAgentCriteriaModel,
  DirectionAgentPageModel
} from '../../../models/direction/direction-agent-page.model';
import {DirectionAgentModel} from '../../../models/direction/direction-agent.model';
import {DirectionUserModel} from '../../../models/direction/direction-user.model';

@Injectable({
  providedIn: 'root'
})
export class DirectionAgentService {
  http = inject(HttpClient);

  search(queryParams: AgentParamsModel, criteria: DirectionAgentCriteriaModel): Observable<PageResponse<AgentPageModel>> {
    const url = `${environment.apiRoot}/direction-agents`;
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

  async createDirectionAgent(directionAgentModel: DirectionAgentModel): Promise<DirectionAgentModel> {
    const directionId = `${directionAgentModel.directionId}`;
    const headers = new HttpHeaders({'directionId': directionId});
    const agent$ = this.http.post<DirectionAgentModel>(`${environment.apiRoot}/direction-agents`,
      instanceToPlain(directionAgentModel),
      {headers: headers});
    return firstValueFrom(agent$);
  }

  async updateDirectionAgent(agentModel: DirectionAgentModel): Promise<DirectionAgentModel> {
    const agent$ = this.http.put<DirectionAgentModel>(`${environment.apiRoot}/direction-agents/${agentModel.userId}`, instanceToPlain(agentModel));
    return firstValueFrom(agent$);
  }

  async retrieveDirectionAgent(agentId: string): Promise<DirectionAgentModel> {
    const user$ = this.http.get<DirectionAgentModel>(
      `${environment.apiRoot}/direction-agents/${agentId}`);
    return await firstValueFrom(user$);
  }

}
