import {Component, inject, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {FormBuilder, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatPaginatorModule, PageEvent} from '@angular/material/paginator';
import {MatSortModule, Sort} from '@angular/material/sort';
import {MatTableModule} from '@angular/material/table';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatDialog, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {TranslateModule} from '@ngx-translate/core';
import {firstValueFrom} from 'rxjs';
import {AgentColumnEnum, AgentParamsModel} from '../../models/agent/agent-params-model';
import {AgentTypeModel} from '../../models/agent/agent-type.model';
import {SddrAgentModel} from '../../models/sddr/sddr-agent.model';
import {SddrModel} from '../../models/sddr/sddr-model';
import {AgentTypeService} from '../../shared/services/agent-type/agent-type.service';
import {SddrAgentService} from '../../shared/services/sddr/sddr-agent.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {USER_STORAGE_KEY} from '../../models/account/login.model';
import {SessionModel} from '../../models/account/session.model';
import {AccountService} from '../../shared/services/account/account.service';
import {NotificationService} from '../../shared/services/notification/notification.service';
import {NotificationEnum} from '../../shared/enum/notification.enum';
import {openConfirmationModal} from '../../confirmation/confirmation.component';

@Component({
  selector: 'app-sddr-agents',
  imports: [MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatPaginatorModule, MatSortModule, MatTableModule, MatIconModule, MatTooltipModule,
    MatDialogModule, NgxMaskDirective, FormControlErrorsComponent, TranslateModule, FormsModule, ReactiveFormsModule],
  templateUrl: './sddr-agents.component.html',
  styleUrl: './sddr-agents.component.scss',
  providers: [provideNgxMask()]
})
export class SddrAgentsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(SddrAgentService);
  private typesService = inject(AgentTypeService);
  private errorHandler = inject(ErrorHandlerService);
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);
  private accountService = inject(AccountService);
  private notificationService = inject(NotificationService);
  @ViewChild('agentDialog') agentDialog?: TemplateRef<unknown>;
  private dialogRef?: MatDialogRef<unknown>;
  private sddrId: number | null = null;
  private loadedAgent: SddrAgentModel | null = null;
  private searchVersion = 0;
  private editVersion = 0;
  agents: SddrAgentModel[] = [];
  displayedColumns = ['LAST_NAME', 'FIRST_NAME', 'CONTACT'];
  types: AgentTypeModel[] = [];
  agentTypeId: number | null = null;
  query = new AgentParamsModel();
  total = 0;
  loading = false;
  failed = false;
  editing = false;
  detailLoading = false;
  saving = false;
  typesFailed = false;
  typesLoading = false;
  formError = '';
  form = this.fb.group({
    firstName: ['', Validators.required], lastName: ['', Validators.required],
    cni: ['', Validators.required], mainMobilePhone: ['', Validators.required],
    agentTypeId: this.fb.control<number | null>(null, Validators.required)
  });

  ngOnInit() {
    const sddr = this.route.parent?.snapshot.data['sddrData'] as SddrModel | undefined;
    this.sddrId = sddr?.id ?? null;
    if (this.sddrId == null) {
      this.failed = true;
      return;
    }
    this.load();
    this.loadTypes();
  }

  async loadTypes() {
    this.typesLoading = true;
    this.typesFailed = false;
    try {
      this.types = await this.typesService.retrieveAgentTypes();
    } catch (error) {
      this.typesFailed = true;
      this.errorHandler.handle(error);
    } finally {
      this.typesLoading = false;
    }
  }

  async load() {
    if (this.sddrId == null) return;
    const version = ++this.searchVersion;
    this.loading = true;
    this.failed = false;
    try {
      const page = await firstValueFrom(this.service.search(this.sddrId, this.agentTypeId, this.query));
      if (version === this.searchVersion) {
        this.agents = page.results;
        this.total = page.totalElements;
      }
    } catch (error) {
      if (version === this.searchVersion) {
        this.failed = true;
        this.errorHandler.handle(error);
      }
    } finally {
      if (version === this.searchVersion) this.loading = false;
    }
  }

  filter() { this.query.pageIndex = 0; this.load(); }
  page(event: PageEvent) { this.query.pageIndex = event.pageIndex; this.query.pageSize = event.pageSize; this.load(); }
  sort(event: Sort) {
    if (!event.direction) return;
    this.query.sortColumn = event.active as AgentColumnEnum;
    this.query.order = event.direction;
    this.query.pageIndex = 0;
    this.load();
  }

  add() {
    ++this.editVersion;
    this.loadedAgent = null;
    this.form.reset();
    this.formError = '';
    this.detailLoading = false;
    this.editing = true;
    this.openDialog();
  }

  async edit(agent: SddrAgentModel) {
    if (this.sddrId == null || !agent.userId) return;
    const version = ++this.editVersion;
    this.editing = true;
    this.openDialog();
    this.detailLoading = true;
    this.loadedAgent = null;
    this.form.reset();
    this.formError = '';
    try {
      const detail = await firstValueFrom(this.service.retrieve(this.sddrId, agent.userId));
      if (version !== this.editVersion) return;
      if (!detail?.userId) throw new Error('Agent introuvable');
      this.loadedAgent = detail;
      this.form.patchValue({firstName: detail.firstName, lastName: detail.lastName, cni: detail.cni,
        mainMobilePhone: detail.contact?.mainMobilePhone, agentTypeId: detail.agentTypeId});
      this.detailLoading = false;
    } catch (error) {
      if (version === this.editVersion) {
        this.formError = 'app.agent.sddr.detailError';
        this.errorHandler.handle(error);
      }
    }
  }

  private openDialog() {
    if (!this.agentDialog || this.dialogRef) return;
    this.dialogRef = this.dialog.open(this.agentDialog, {width: '700px', disableClose: true});
    this.dialogRef.afterClosed().subscribe(() => {
      this.dialogRef = undefined;
      ++this.editVersion;
      this.editing = false;
    });
  }

  cancel() { ++this.editVersion; this.editing = false; this.dialogRef?.close(); }

  get accountLocked(): boolean | null {
    return this.loadedAgent?.accountLocked ?? null;
  }

  updateUserAccount() {
    const agent = this.loadedAgent;
    if (!agent?.userId || agent.accountLocked == null || this.saving || this.detailLoading) return;
    const version = this.editVersion;
    const message = agent.accountLocked ? 'app.agent.form.enableUserAccount' : 'app.agent.form.disableUserAccount';
    openConfirmationModal(this.dialog, message).subscribe(async confirmed => {
      if (!confirmed || version !== this.editVersion || this.saving) return;
      this.saving = true;
      this.formError = '';
      try {
        await this.accountService.updateAccount({userId: agent.userId, accountLocked: !agent.accountLocked});
        this.notificationService.sendNotification('app.form.success', NotificationEnum.SUCCESS);
        this.cancel();
        this.load();
      } catch (error: any) {
        this.formError = error.error?.errorCode ? `app.form.errors.${error.error.errorCode}` : 'common.error.technicalError';
        this.errorHandler.handle(error);
      } finally {
        this.saving = false;
      }
    });
  }

  async save() {
    if (this.sddrId == null || this.detailLoading || this.saving || this.typesFailed || this.typesLoading) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving = true;
    this.formError = '';
    const value = this.form.getRawValue();
    let userId: string | null = null;
    try {
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      userId = stored ? (JSON.parse(stored) as SessionModel).userId : null;
    } catch { userId = null; }
    const agent: SddrAgentModel = {
      ...this.loadedAgent, sddrId: this.sddrId, userId: this.loadedAgent?.userId ?? null,
      firstName: value.firstName, lastName: value.lastName, cni: value.cni,
      agentTypeId: value.agentTypeId, contact: {...this.loadedAgent?.contact, phone: this.loadedAgent?.contact?.phone ?? null,
        email: this.loadedAgent?.contact?.email ?? null, secondMobilePhone: this.loadedAgent?.contact?.secondMobilePhone ?? null,
        mainMobilePhone: value.mainMobilePhone},
      createdBy: this.loadedAgent?.createdBy ?? userId, updatedBy: userId
    };
    try {
      await firstValueFrom(this.service.save(agent));
      this.cancel();
      this.load();
    } catch (error: any) {
      this.formError = error.error?.errorCode ? `app.form.errors.${error.error.errorCode}` : 'common.error.technicalError';
      this.errorHandler.handle(error);
    } finally { this.saving = false; }
  }
}
