import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {firstValueFrom, map, Observable} from 'rxjs';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';
import {instanceToPlain, plainToInstance} from 'class-transformer';
import {AgentModel} from '../../../models/agent/agent.model';
import {AgentTypeModel} from '../../../models/agent/agent-type.model';
import {AgentParamsModel} from '../../../models/agent/agent-params-model';
import {AgentCriteriaModel, AgentPageModel} from '../../../models/agent/agent-page.model';

@Injectable({
  providedIn: 'root'
})
export class AgentService {
  http = inject(HttpClient);

  search(queryParams: AgentParamsModel, criteria: AgentCriteriaModel): Observable<PageResponse<AgentPageModel>> {
    const url = `${environment.apiRoot}/agents`;
    return this.http
      .put<PageResponse<AgentPageModel>>(url, instanceToPlain(criteria), {
        params: new HttpParams()
          .set('sortColumn', queryParams.sortColumn)
          .set('order', queryParams.order.toString().toLocaleUpperCase())
          .set('pageIndex', queryParams.pageIndex.toString())
          .set('pageSize', queryParams.pageSize.toString()),
      })
      .pipe(
        map((response: PageResponse<AgentPageModel>) => {
          response.results = plainToInstance(AgentPageModel, response.results);
          return response;
        })
      )
  }

  async retrieveAgentTypes(): Promise<AgentTypeModel[]> {
    const agentTypes$ = this.http.get<AgentTypeModel[]>(`${environment.apiRoot}/agent-types`);
    return firstValueFrom(agentTypes$);
  }


  async createAgent(agentModel: AgentModel): Promise<AgentModel> {
    const agent$ = this.http.post<AgentModel>(`${environment.apiRoot}/agents`, instanceToPlain(agentModel));
    return firstValueFrom(agent$);
  }

  async updateAgent(agentModel: AgentModel): Promise<AgentModel> {
    const agent$ = this.http.put<AgentModel>(`${environment.apiRoot}/agents/${agentModel.userId}`, instanceToPlain(agentModel));
    return firstValueFrom(agent$);
  }

  async retrieveAgent(agentId: string): Promise<AgentModel> {
    const user$ = this.http.get<AgentModel>(
      `${environment.apiRoot}/agents/${agentId}`);
    return await firstValueFrom(user$);
  }

}
