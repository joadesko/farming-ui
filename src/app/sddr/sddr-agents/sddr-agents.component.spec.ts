import {TestBed} from '@angular/core/testing';
import {ActivatedRoute} from '@angular/router';
import {provideNoopAnimations} from '@angular/platform-browser/animations';
import {TranslateModule, TranslateService} from '@ngx-translate/core';
import {of, Subject, throwError} from 'rxjs';
import {SddrAgentsComponent} from './sddr-agents.component';
import {SddrAgentService} from '../../shared/services/sddr/sddr-agent.service';
import {AgentTypeService} from '../../shared/services/agent-type/agent-type.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {SddrAgentModel} from '../../models/sddr/sddr-agent.model';
import {AccountService} from '../../shared/services/account/account.service';
import {MatDialog} from '@angular/material/dialog';
import {NotificationService} from '../../shared/services/notification/notification.service';

describe('SddrAgentsComponent', () => {
  const agent: SddrAgentModel = {sddrId: 7, userId: 'u', firstName: 'A', lastName: 'B', cni: 'C',
    agentTypeId: 2, contact: {phone: 'fixe', email: 'a@b.c', mainMobilePhone: '123', secondMobilePhone: null},
    dateOfBirth: '2000-01-01', accountLocked: true};
  let component: SddrAgentsComponent;
  let service: jasmine.SpyObj<SddrAgentService>;
  let account: jasmine.SpyObj<AccountService>;
  let route: any;

  beforeEach(() => {
    service = jasmine.createSpyObj('SddrAgentService', ['search', 'retrieve', 'save']);
    service.search.and.returnValue(of({results: [agent], totalElements: 1}));
    service.retrieve.and.returnValue(of(agent));
    service.save.and.returnValue(of(agent));
    account = jasmine.createSpyObj('AccountService', ['updateAccount']);
    account.updateAccount.and.resolveTo();
    route = {parent: {snapshot: {data: {sddrData: {id: 7}}}}};
    TestBed.configureTestingModule({imports: [SddrAgentsComponent, TranslateModule.forRoot()], providers: [
      provideNoopAnimations(),
      {provide: ActivatedRoute, useValue: route}, {provide: SddrAgentService, useValue: service},
      {provide: AgentTypeService, useValue: {retrieveAgentTypes: () => Promise.resolve([])}},
      {provide: AccountService, useValue: account},
      {provide: NotificationService, useValue: {sendNotification: () => {}}},
      {provide: ErrorHandlerService, useValue: {handle: () => of([])}}
    ]});
    component = TestBed.runInInjectionContext(() => new SddrAgentsComponent());
  });

  it('uses the parent SDDR and resets the page when filtering', async () => {
    component.ngOnInit();
    await Promise.resolve();
    expect(service.search).toHaveBeenCalledWith(7, null, component.query);
    expect(component.agents).toEqual([agent]);
    component.query.pageIndex = 3;
    component.agentTypeId = 2;
    component.filter();
    expect(component.query.pageIndex).toBe(0);
    expect(service.search).toHaveBeenCalledWith(7, 2, component.query);
  });

  it('does not request agents when parent data is missing', () => {
    route.parent = null;
    component.ngOnInit();
    expect(component.failed).toBeTrue();
    expect(service.search).not.toHaveBeenCalled();
  });

  it('loads the full agent and preserves fields on update', async () => {
    component.ngOnInit();
    await component.edit(agent);
    component.form.patchValue({firstName: 'Nouveau'});
    await component.save();
    const saved = service.save.calls.mostRecent().args[0];
    expect(saved.firstName).toBe('Nouveau');
    expect(saved.dateOfBirth).toBe('2000-01-01');
    expect(saved.accountLocked).toBeTrue();
    expect(saved.contact?.email).toBe('a@b.c');
    expect(saved.sddrId).toBe(7);
  });

  it('creates a new agent in the parent SDDR', async () => {
    component.ngOnInit();
    await Promise.resolve();
    component.add();
    component.form.setValue({firstName: 'A', lastName: 'B', cni: 'C', mainMobilePhone: '123', agentTypeId: 2});
    await component.save();
    expect(service.save.calls.mostRecent().args[0].sddrId).toBe(7);
    expect(service.save.calls.mostRecent().args[0].userId).toBeNull();
    expect(component.editing).toBeFalse();
  });

  it('does not save when detail loading fails or the form is invalid', async () => {
    component.ngOnInit();
    service.retrieve.and.returnValue(throwError(() => new Error('failed')));
    await component.edit(agent);
    expect(component.formError).toBe('app.agent.sddr.detailError');
    await component.save();
    expect(service.save).not.toHaveBeenCalled();
    component.add();
    await component.save();
    expect(service.save).not.toHaveBeenCalled();
  });

  it('ignores stale search results', async () => {
    const first = new Subject<any>();
    const second = new Subject<any>();
    service.search.and.returnValues(first, second);
    component.ngOnInit();
    component.filter();
    second.next({results: [agent], totalElements: 1});
    first.next({results: [], totalElements: 0});
    await Promise.resolve();
    expect(component.agents).toEqual([agent]);
  });

  it('renders the same columns as direction and opens editing from the row', async () => {
    const fixture = TestBed.createComponent(SddrAgentsComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('mat-row').length).toBe(1);
    const edit = spyOn(fixture.componentInstance, 'edit');
    expect(fixture.componentInstance.displayedColumns).toEqual(['LAST_NAME', 'FIRST_NAME', 'CONTACT']);
    fixture.nativeElement.querySelector('mat-row').click();
    expect(edit).toHaveBeenCalledWith(agent);
  });

  it('closes the agent dialog without saving when cancel is clicked', async () => {
    const fixture = TestBed.createComponent(SddrAgentsComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('mat-row').click();
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.componentInstance.form.patchValue({firstName: 'Modifié'});
    const dialog = TestBed.inject(MatDialog);
    const cancel = document.querySelector<HTMLButtonElement>('.agent-dialog mat-dialog-actions button');
    expect(cancel).not.toBeNull();
    cancel?.click();
    await fixture.whenStable();
    expect(dialog.openDialogs.length).toBe(0);
    expect(service.save).not.toHaveBeenCalled();
    fixture.nativeElement.querySelector('mat-row').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.form.controls.firstName.value).toBe('A');
  });

  it('does not show a global invalid-form error when cancelling an incomplete agent', async () => {
    const fixture = TestBed.createComponent(SddrAgentsComponent);
    fixture.detectChanges();
    fixture.componentInstance.add();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(document.querySelector('.agent-dialog')).not.toBeNull();
    fixture.componentInstance.form.controls.firstName.markAsTouched();
    fixture.detectChanges();
    expect(document.querySelector('.agent-dialog p[role="alert"]')).toBeNull();
    document.querySelector<HTMLButtonElement>('.agent-dialog mat-dialog-actions button')?.click();
    fixture.detectChanges();
    expect(document.querySelector('.agent-dialog p[role="alert"]')).toBeNull();
    expect(service.save).not.toHaveBeenCalled();
  });

  it('translates the detail error in the form', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {app: {agent: {sddr: {detailError: 'Unable to load this agent.'}}}});
    translate.use('en');
    const fixture = TestBed.createComponent(SddrAgentsComponent);
    fixture.detectChanges();
    service.retrieve.and.returnValue(throwError(() => new Error('failed')));
    await fixture.componentInstance.edit(agent);
    fixture.detectChanges();
    expect(document.querySelector('.mat-mdc-dialog-container [role="alert"]')?.textContent).toContain('Unable to load this agent.');
  });

  it('confirms before enabling an agent account', async () => {
    const fixture = TestBed.createComponent(SddrAgentsComponent);
    fixture.detectChanges();
    await fixture.componentInstance.edit(agent);
    fixture.detectChanges();
    const button = document.querySelector<HTMLButtonElement>('.mat-mdc-dialog-container button[color="warn"]');
    expect(button).not.toBeNull();
    button?.click();
    const dialog = TestBed.inject(MatDialog);
    dialog.openDialogs[dialog.openDialogs.length - 1].close(true);
    await fixture.whenStable();
    expect(account.updateAccount).toHaveBeenCalledWith({userId: 'u', accountLocked: false});
  });

  it('does not change an account when confirmation is cancelled', async () => {
    const fixture = TestBed.createComponent(SddrAgentsComponent);
    fixture.detectChanges();
    await fixture.componentInstance.edit({...agent, accountLocked: false});
    fixture.detectChanges();
    document.querySelector<HTMLButtonElement>('.mat-mdc-dialog-container button[color="warn"]')?.click();
    const dialog = TestBed.inject(MatDialog);
    dialog.openDialogs[dialog.openDialogs.length - 1].close(false);
    await fixture.whenStable();
    expect(account.updateAccount).not.toHaveBeenCalled();
  });

  it('hides the account action when its status is unknown', async () => {
    service.retrieve.and.returnValue(of({...agent, accountLocked: null}));
    const fixture = TestBed.createComponent(SddrAgentsComponent);
    fixture.detectChanges();
    await fixture.componentInstance.edit(agent);
    fixture.detectChanges();
    expect(document.querySelector('.mat-mdc-dialog-container button[color="warn"]')).toBeNull();
  });
});