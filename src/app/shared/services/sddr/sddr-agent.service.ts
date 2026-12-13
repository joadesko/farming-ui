import {HttpClient, HttpParams} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {environment} from '../../../../environments/environment';
import {AgentParamsModel} from '../../../models/agent/agent-params-model';
import {SddrAgentModel} from '../../../models/sddr/sddr-agent.model';
import {PageResponse} from '../../../models/tableDatasource/page-response.model';

@Injectable({providedIn: 'root'})
export class SddrAgentService {
  private http = inject(HttpClient);

  search(sddrId: number, agentTypeId: number | null, query: AgentParamsModel) {
    const params = new HttpParams().set('sortColumn', query.sortColumn)
      .set('order', query.order.toUpperCase()).set('pageIndex', query.pageIndex).set('pageSize', query.pageSize);
    return this.http.put<PageResponse<SddrAgentModel>>(`${environment.apiRoot}/sddrs/${sddrId}/agents`,
      {sddrId, agentTypeId}, {params});
  }

  retrieve(sddrId: number, userId: string) {
    return this.http.get<SddrAgentModel>(`${environment.apiRoot}/sddrs/${sddrId}/agents/${encodeURIComponent(userId)}`);
  }

  save(agent: SddrAgentModel) {
    const url = `${environment.apiRoot}/sddrs/${agent.sddrId}/agents`;
    return agent.userId
      ? this.http.put<SddrAgentModel>(`${url}/${encodeURIComponent(agent.userId)}`, agent)
      : this.http.post<SddrAgentModel>(url, agent);
  }
}