import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../../environments/environment';
import {firstValueFrom} from 'rxjs';
import {AgentTypeModel} from '../../../models/agent/agent-type.model';

@Injectable({
  providedIn: 'root'
})
export class AgentTypeService {
  http = inject(HttpClient);

  async retrieveAgentTypes(): Promise<AgentTypeModel[]> {
    const agentTypes$ = this.http.get<AgentTypeModel[]>(`${environment.apiRoot}/agent-types`);
    return firstValueFrom(agentTypes$);
  }
}
