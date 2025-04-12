import {Component} from '@angular/core';
import {ReactiveFormsModule} from '@angular/forms';
import {ContactComponent} from '../../../contact/contact.component';
import {AddressComponent} from '../../../address/address.component';
import {CustomDateFnsModule} from '../../../shared/material/custom-date-fns.module';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {MatIconModule} from '@angular/material/icon';
import {MatButton} from '@angular/material/button';
import {TranslateModule} from '@ngx-translate/core';
import {FormGlobalErrorsComponent} from '../../../shared/form-global-errors/form-global-errors.component';
import {AgentDetailComponent} from '../../agents/agent-detail/agent-detail.component';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {
  LoadingContainerComponent
} from "../../../shared/loading-container/loading-container/loading-container.component";
import {UserTypeEnum} from '../../../models/user/userParams.model';


@Component({
  selector: 'app-supplier-detail',
  imports: [
    CustomDateFnsModule,
    MatCard,
    MatCardTitle,
    MatCardHeader,
    ReactiveFormsModule,
    MatCardContent,
    MatFormField,
    MatInput,
    MatLabel,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    ContactComponent,
    AddressComponent,
    MatCardActions,
    MatButton,
    TranslateModule,
    FormGlobalErrorsComponent,
    LoadingContainerComponent
  ],
  templateUrl: './supplier-detail.component.html',
  standalone: true,
  styleUrl: './supplier-detail.component.scss',
  providers: [LoadingService]
})
export class SupplierDetailComponent extends AgentDetailComponent{
  override path = '/suppliers';
  override userType = UserTypeEnum.SUPPLIER;


}

