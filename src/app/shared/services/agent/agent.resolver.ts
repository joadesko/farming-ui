import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {AgentService} from './agent.service';
import {AgentModel} from '../../../models/agent/agent.model';

export const agentResolver: ResolveFn<AgentModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot) => {
  const agentId = route.paramMap.get("agentId");
  if (!agentId) {
    return null;
  }
  const agentService = inject(AgentService);
  return agentService.retrieveAgent(agentId);
  }
