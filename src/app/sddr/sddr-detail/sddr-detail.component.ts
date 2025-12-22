import {Component, inject, OnInit} from '@angular/core';
import {FormBuilder, FormGroupDirective, ReactiveFormsModule, Validators} from '@angular/forms';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {ActivatedRoute, Router} from '@angular/router';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../shared/form-global-errors/form-global-errors.component';
import {triggerValidation} from '../../shared/utils/formUtils';
import {MatStepper} from '@angular/material/stepper';
import {MatButton} from '@angular/material/button';
import {MatCardActions, MatCardContent} from '@angular/material/card';
import {TranslateModule} from '@ngx-translate/core';
import {LoadingContainerComponent} from '../../shared/loading-container/loading-container/loading-container.component';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {FormControlErrorsComponent} from '../../shared/form-control-errors/form-control-errors.component';
import {MatIconModule} from '@angular/material/icon';
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';
import {SddrService} from '../../shared/services/sddr/sddr.service';
import {SddrDepartmentModel} from '../../models/sddr/sddr-department.model';
import {SddrModel} from '../../models/sddr/sddr-model';
import {MatChip, MatChipSet} from '@angular/material/chips';

@Component({
  selector: 'app-sddr-detail',
  imports: [
    CustomDateFnsModule,
    ReactiveFormsModule,
    MatCardContent,
    MatFormField,
    MatInput,
    MatLabel,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatCardActions,
    MatButton,
    TranslateModule,
    FormGlobalErrorsComponent,
    LoadingContainerComponent,
    FormControlErrorsComponent,
    MatChip,
    MatChipSet,
  ],
  templateUrl: './sddr-detail.component.html',
  standalone: true,
  styleUrl: './sddr-detail.component.scss'
})
export class SddrDetailComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private formGroupDirective = inject(FormGroupDirective);
  private stepper = inject(MatStepper);
  private errorHandler = inject(ErrorHandlerService);
  private sddrService = inject(SddrService);
  private router = inject(Router);
  private loadingService = inject(LoadingService);
  sddrForm = this.createSddrForm();
  departments: SddrDepartmentModel[] | null = [];
  private readonly _prefix: string = "app.campaign.form.errors.";
  private readonly campaign_not_found: string = "app.campaign.form.errors.CAMP00003";
  loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();
  errors: IFormGlobalError[] = [];
  private routeDataName = "sddrData";
  private route = inject(ActivatedRoute);
  private sddrData!: SddrModel;

  ngOnInit(): void {
    this.formGroupDirective.form.addControl('sddrForm', this.sddrForm);
    this.sddrData = this.route.snapshot.data[this.routeDataName];
    if (this.sddrData.id) {
      this.departments = this.sddrData.departments;
      this.populateForm(this.sddrData);
    }
  }


  get id() {
    return this.sddrForm.controls.id;
  }

  get name() {
    return this.sddrForm.controls.name;
  }

  private sddrFormToModel() {
    new SddrModel(
      this.id.value,
      this.name.value
    )
  }

  async onCancel() {
    await this.router.navigate(['/sddrs']);
  }

  async save() {
    if (this.sddrData.id) {
      this.errors = [];
      this.setValidators();
      if (this.sddrForm.valid) {
        this.loadingService.initLoadingCount();
        try {
          await this.sddrService.updateSddr(this.convertFormToModel());
          this.loadingService.decrementLoadingCount();
          this.stepper.next();
        } catch (error: any) {
          if (error.error?.errorCode) {
            this.loadingService.decrementLoadingCount();
            this.errors.push(new IFormGlobalError(this._prefix + error.error.errorCode));
          } else {
            this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
            this.errorHandler.handle(error);
          }
        }
      } else {
        this.errors.unshift(new IFormGlobalError('common.error.invalidForm'));
      }
    } else {
      this.errors.push(new IFormGlobalError(this.campaign_not_found));
    }
  }

  private createSddrForm() {
    return this.formBuilder.group({
      id: this.formBuilder.control<number | null>(null),
      name: this.formBuilder.control<string | null>(null)
    });
  }

  private setValidators() {
    this.name.setValidators([Validators.required]);
    triggerValidation(this.sddrForm);
  }

  private populateForm(data: SddrModel) {
    this.id.setValue(data.id);
    this.name.setValue(data.name);
  }
  private convertFormToModel() {
    return new SddrModel(
      this.id.value,
      this.name.value
    );
  }
}

