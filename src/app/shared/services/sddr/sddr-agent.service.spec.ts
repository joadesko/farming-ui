import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {SddrAgentService} from './sddr-agent.service';
import {AgentParamsModel} from '../../../models/agent/agent-params-model';
import {SddrAgentModel} from '../../../models/sddr/sddr-agent.model';
import {environment} from '../../../../environments/environment';

describe('SddrAgentService', () => {
  let service: SddrAgentService;
  let http: HttpTestingController;
  const url = `${environment.apiRoot}/sddrs/12/agents`;
  const agent: SddrAgentModel = {sddrId: 12, userId: null, firstName: 'A', lastName: 'B', cni: 'C', contact: null, agentTypeId: 3};

  beforeEach(() => {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    service = TestBed.inject(SddrAgentService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('sends scoped criteria and pagination to the search endpoint', () => {
    service.search(12, 3, new AgentParamsModel()).subscribe();
    const req = http.expectOne(request => request.url === url);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({sddrId: 12, agentTypeId: 3});
    expect(req.request.params.get('order')).toBe('ASC');
    expect(req.request.params.get('sortColumn')).toBe('LAST_NAME');
    expect(req.request.params.get('pageIndex')).toBe('0');
    expect(req.request.params.get('pageSize')).toBe('10');
    req.flush({results: [], totalElements: 0});
  });

  it('creates, retrieves and updates with an encoded identifier', () => {
    service.save(agent).subscribe();
    const create = http.expectOne(url);
    expect(create.request.method).toBe('POST');
    create.flush(agent);
    service.retrieve(12, 'a/b').subscribe();
    const detail = http.expectOne(`${url}/a%2Fb`);
    expect(detail.request.method).toBe('GET');
    detail.flush(agent);
    service.save({...agent, userId: 'a/b'}).subscribe();
    const update = http.expectOne(`${url}/a%2Fb`);
    expect(update.request.method).toBe('PUT');
    update.flush(agent);
  });
});