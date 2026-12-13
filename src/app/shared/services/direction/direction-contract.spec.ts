import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {DirectionUserService} from './direction-user.service';
import {DirectionAgentService} from './direction-agent.service';
import {DirectionUserCriteriaModel, DirectionUserModel} from '../../../models/direction/direction-user.model';
import {DirectionAgentCriteriaModel} from '../../../models/direction/direction-agent-page.model';
import {DirectionAgentModel} from '../../../models/direction/direction-agent.model';
import {DirectionUserParamsModel} from '../../../models/direction/direction-user-params-model';
import {AgentParamsModel} from '../../../models/agent/agent-params-model';
import {environment} from '../../../../environments/environment';

describe('Direction API contracts', () => {
  let http: HttpTestingController;
  let users: DirectionUserService;
  let agents: DirectionAgentService;

  beforeEach(() => {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    http = TestBed.inject(HttpTestingController);
    users = TestBed.inject(DirectionUserService);
    agents = TestBed.inject(DirectionAgentService);
  });

  afterEach(() => http.verify());

  it('searches and creates users within the direction', async () => {
    users.search(new DirectionUserParamsModel(), new DirectionUserCriteriaModel(null, 12)).subscribe();
    const search = http.expectOne(req => req.url === `${environment.apiRoot}/directions/12/users`);
    expect(search.request.method).toBe('PUT');
    search.flush({results: []});
    const user = new DirectionUserModel();
    user.directionId = 12;
    const created = users.createDirectionUser(user);
    const create = http.expectOne(`${environment.apiRoot}/directions/12/users`);
    expect(create.request.method).toBe('POST');
    create.flush({});
    await created;
  });

  it('searches and updates agents within the direction', async () => {
    agents.search(new AgentParamsModel(), new DirectionAgentCriteriaModel(12)).subscribe();
    const search = http.expectOne(req => req.url === `${environment.apiRoot}/directions/12/agents`);
    expect(search.request.method).toBe('PUT');
    search.flush({results: []});
    const agent = new DirectionAgentModel(12, 1, 'agent-1');
    const updated = agents.updateDirectionAgent(agent);
    const update = http.expectOne(`${environment.apiRoot}/directions/12/agents/agent-1`);
    expect(update.request.method).toBe('PUT');
    update.flush({});
    await updated;
  });

  it('reads and updates a user using the direction and encoded user ID', async () => {
    const result = users.getDirectionUser(12, 'user/1');
    const get = http.expectOne(`${environment.apiRoot}/directions/12/users/user%2F1`);
    expect(get.request.method).toBe('GET');
    get.flush({userId: 'user/1'});
    await result;
    const user = new DirectionUserModel('user/1');
    user.directionId = 12;
    const updated = users.updateDirectionUser(user);
    const put = http.expectOne(`${environment.apiRoot}/directions/12/users/user%2F1`);
    expect(put.request.method).toBe('PUT');
    put.flush({});
    await updated;
  });

  it('creates and reads an agent using the direction', async () => {
    const created = agents.createDirectionAgent(new DirectionAgentModel(12));
    const post = http.expectOne(`${environment.apiRoot}/directions/12/agents`);
    expect(post.request.method).toBe('POST');
    post.flush({});
    await created;
    const result = agents.retrieveDirectionAgent(12, 'agent/1');
    const get = http.expectOne(`${environment.apiRoot}/directions/12/agents/agent%2F1`);
    expect(get.request.method).toBe('GET');
    get.flush({});
    await result;
  });
});