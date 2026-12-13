import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {SddrService} from './sddr.service';
import {SddrParamsModel} from '../../../models/sddr/sddr-params-model';
import {environment} from '../../../../environments/environment';

describe('SddrService', () => {
  it('retrieves the current user SDDR with the required header', async () => {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    const service = TestBed.inject(SddrService);
    const http = TestBed.inject(HttpTestingController);
    const result = service.getSddrByUserId('user-123');
    const request = http.expectOne(`${environment.apiRoot}/sddr`);
    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('userId')).toBe('user-123');
    request.flush({id: 12, name: 'Dakar'});
    expect(await result).toEqual(jasmine.objectContaining({id: 12}));
    http.verify();
  });

  it('requests a sorted and paginated list using the backend contract', () => {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    const service = TestBed.inject(SddrService);
    const http = TestBed.inject(HttpTestingController);
    service.retrieveSddr(new SddrParamsModel(undefined, 'desc', 2, 10)).subscribe(response => {
      expect(response.totalElements).toBe(1);
      expect(response.results[0].name).toBe('Dakar');
    });
    const request = http.expectOne(req => req.url === `${environment.apiRoot}/sddrs`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.params.get('sortColumn')).toBe('NAME');
    expect(request.request.params.get('order')).toBe('DESC');
    expect(request.request.params.get('pageIndex')).toBe('2');
    expect(request.request.params.get('pageSize')).toBe('10');
    request.flush({totalElements: 1, results: [{id: 12, name: 'Dakar'}]});
    http.verify();
  });
});