import {Component, inject, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {TranslateModule} from '@ngx-translate/core';
import {SddrUserModel} from '../../models/sddr/sddr-user.model';
import {Contact} from '../../models/contact.model';
import {SddrUserService} from '../../shared/services/sddr/sddr-user.service';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';

@Component({
  selector: 'app-sddr-user',
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, TranslateModule],
  templateUrl: './sddr-user.component.html',
  styleUrl: './sddr-user.component.scss'
})
export class SddrUserComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(SddrUserService);
  private errorHandler = inject(ErrorHandlerService);
  private builder = inject(FormBuilder);
  sddrId: number | null = null;
  user: SddrUserModel | null = null;
  lookupId = this.builder.nonNullable.control('');
  busy = false;
  message = '';
  form = this.builder.nonNullable.group({
    lastName: ['', Validators.required],
    firstName: ['', Validators.required],
    cni: ['', Validators.required],
    mainMobilePhone: ['', Validators.required]
  });

  ngOnInit(): void {
    this.sddrId = this.route.parent?.snapshot.data['sddrData']?.id ?? null;
  }

  reset(): void {
    this.user = null;
    this.form.reset();
    this.message = '';
  }

  async lookup(): Promise<void> {
    const id = this.lookupId.value.trim();
    if (this.sddrId == null || !id || this.busy) return;
    this.reset();
    this.busy = true;
    try {
      const user = await this.service.getAdmin(this.sddrId, id);
      if (!user || user.userId !== id) {
        this.message = 'app.sddr-user.not-found';
        return;
      }
      this.user = user;
      this.form.patchValue({lastName: user.lastName ?? '', firstName: user.firstName ?? '',
        cni: user.cni ?? '', mainMobilePhone: user.contact?.mainMobilePhone ?? ''});
    } catch (error) {
      this.errorHandler.handle(error);
    } finally {
      this.busy = false;
    }
  }

  async save(): Promise<void> {
    if (this.sddrId == null || this.busy) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.busy = true;
    this.message = '';
    const values = this.form.getRawValue();
    const user = Object.assign(new SddrUserModel(), this.user, values, {
      sddrId: this.sddrId,
      contact: Object.assign(new Contact(), this.user?.contact, {mainMobilePhone: values.mainMobilePhone})
    });
    try {
      if (this.user) await this.service.updateAdmin(user);
      else await this.service.createAdmin(user);
      this.reset();
      this.message = 'app.sddr-user.saved';
    } catch (error) {
      this.errorHandler.handle(error);
    } finally {
      this.busy = false;
    }
  }
}