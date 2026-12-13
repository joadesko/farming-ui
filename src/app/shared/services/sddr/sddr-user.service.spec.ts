import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {SddrUserService} from './sddr-user.service';
import {SddrUserModel} from '../../../models/sddr/sddr-user.model';
import {environment} from '../../../../environments/environment';

describe('SddrUserService', () => {
  let service: SddrUserService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    service = TestBed.inject(SddrUserService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('updates the super admin belonging to the selected SDDR', async () => {
    const user = new SddrUserModel(12, 'user-1', 'A', 'B');
    const result = service.updateSddrSuperAdminUser(user);
    const request = http.expectOne(`${environment.apiRoot}/sddrs/12/super-admin`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body.userId).toBe('user-1');
    request.flush(user);
    expect(await result).toEqual(jasmine.objectContaining({userId: 'user-1'}));
  });

  it('creates a super admin for the selected SDDR', async () => {
    const user = new SddrUserModel(12, null, 'A', 'B');
    const result = service.createSddrSuperAdminUser(user);
    const request = http.expectOne(`${environment.apiRoot}/sddrs/12/super-admin`);
    expect(request.request.method).toBe('POST');
    request.flush(user);
    await result;
  });

  it('accepts an empty super admin response', async () => {
    const result = service.retrieveSddrAdminUser(12);
    http.expectOne(`${environment.apiRoot}/sddrs/12/super-admin`).flush(null);
    expect(await result).toBeNull();
  });

  it('uses the scoped admin endpoints and encodes user identifiers', async () => {
    const user = new SddrUserModel(12, 'a/b', 'A', 'B');
    const lookup = service.getAdmin(12, 'a/b');
    const get = http.expectOne(`${environment.apiRoot}/sddrs/12/admins/a%2Fb`);
    expect(get.request.method).toBe('GET');
    get.flush(user);
    expect((await lookup)?.userId).toBe('a/b');
    const update = service.updateAdmin(user);
    const put = http.expectOne(`${environment.apiRoot}/sddrs/12/admins/a%2Fb`);
    expect(put.request.method).toBe('PUT');
    put.flush(user);
    await update;
    const create = service.createAdmin(user);
    const post = http.expectOne(`${environment.apiRoot}/sddrs/12/admins`);
    expect(post.request.method).toBe('POST');
    post.flush(user);
    await create;
  });
});