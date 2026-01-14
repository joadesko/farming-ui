import {Component, inject} from '@angular/core';
import {MatCard} from '@angular/material/card';
import {MatStep, MatStepLabel, MatStepper} from '@angular/material/stepper';
import {TranslatePipe} from '@ngx-translate/core';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {SupplierCompanyDetailComponent} from '../supplier-company-detail/supplier-company-detail.component';
import {SupplierCompanyAdminComponent} from '../supplier-company-admin/supplier-company-admin.component';

@Component({
  selector: 'app-supplier-company-step',
  imports: [
    MatCard,
    MatStep,
    MatStepLabel,
    MatStepper,
    TranslatePipe,
    ReactiveFormsModule,
    SupplierCompanyDetailComponent,
    SupplierCompanyAdminComponent
  ],
  templateUrl: './supplier-company-step.component.html',
  standalone: true,
  styleUrl: './supplier-company-step.component.scss'
})
export class SupplierCompanyStepComponent {
  private formBuilder = inject(FormBuilder);
  stepsForm = this.formBuilder.group({});
}
