import {Component, inject, OnInit, viewChild} from '@angular/core';
import {UserModel} from '../../../models/user/user.model';
import {ActivatedRoute, Router} from '@angular/router';
import {AbstractControl, FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {UserService} from '../../../shared/services/user/user.service';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {CustomDateFnsModule} from '../../../shared/material/custom-date-fns.module';

import {MatIconModule} from '@angular/material/icon';
import {AddressComponent} from '../../../address/address.component';
import {ContactComponent} from '../../../contact/contact.component';
import {MatButton} from '@angular/material/button';
import {triggerValidation} from '../../../shared/utils/formUtils';
import {Contact} from '../../../models/contact.model';
import {Address} from '../../../models/address.model';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {CountryService} from '../../../shared/services/country/country.service';
import {UserTypeEnum} from '../../../models/user/userParams.model';
import {
  LoadingContainerComponent
} from '../../../shared/loading-container/loading-container/loading-container.component';
import {
  FormGlobalErrorsComponent,
  IFormGlobalError
} from '../../../shared/form-global-errors/form-global-errors.component';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../../../shared/enum/loadingStatus.enum';
import {ErrorHandlerService} from '../../../shared/services/errorHandler/errorHandler.service';
import {TranslateModule} from '@ngx-translate/core';
import {NotificationService} from '../../../shared/services/notification/notification.service';
import {NotificationEnum} from '../../../shared/enum/notification.enum';
import {CountryEnum} from '../../../models/country/country.enum';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask';

@Component({
  selector: 'app-agent-detail',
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
    LoadingContainerComponent,
    FormGlobalErrorsComponent,
    TranslateModule,
    NgxMaskDirective
  ],
  templateUrl: './agent-detail.component.html',
  standalone: true,
  styleUrl: './agent-detail.component.scss',
  providers: [LoadingService, provideNgxMask()]
})
export class AgentDetailComponent implements OnInit {
  protected formBuilder = inject(FormBuilder);
  protected errorHandler = inject(ErrorHandlerService);
  protected userService = inject(UserService);
  protected countryService = inject(CountryService);
  protected loadingService = inject(LoadingService);
  protected notificationService = inject(NotificationService);
  form = this.createForm();
  contactForm = viewChild<ContactComponent>("contact");
  addressForm = viewChild<AddressComponent>("address");
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  private organizationId: number | null = null;
  private userData!: UserModel;
  protected path = '/agents';
  protected userType = UserTypeEnum.AGENT;


  errors: IFormGlobalError[] = [];

   private route = inject(ActivatedRoute);
   private router = inject(Router);
   private  _prefix: string = "app.user.form.errors.";
   loadingStatus$: Observable<LoadingStatusEnum> = this.loadingService.loadingStatusSub.asObservable();


  ngOnInit(): void {
    this.getUserSessionData();
    this.countryService.setContact(null);
    this.countryService.setAddress(null);
    this.userData = this.route.snapshot.data["user"];
    if (this.userData) {
      this.createdBy = this.userData.createdBy;
      this.populateForm(this.userData);
    }
  }

  get userId(){
    return this.form.controls.userId;
  }
  get firstName(){
    return this.form.controls.firstName;
  }
  get middleName() {
    return this.form.controls.middleName;
  }
  get lastName(){
    return this.form.controls.lastName;
  }
  get dateOfBirth(){
    return this.form.controls.dateOfBirth;
  }
  get placeOfBirth(){
    return this.form.controls.placeOfBirth;
  }
  get cni(){
    return this.form.controls.cni;
  }

  async onCancel() {
    await this.router.navigate([this.path]);
  }

  async save(){
    this.errors = [];
    this.setValidators();
    if (this.form.valid) {
      this.loadingService.initLoadingCount();
      try {
        const agent = this.convertFormToModel();
        if (agent.userId != null) {
         await this.userService.updateUser(agent);
         this.loadingService.decrementLoadingCount();
         this.notificationService.sendNotification('success', NotificationEnum.SUCCESS);
        } else {
          await this.userService.saveUser(agent, this.userType);
          this.loadingService.decrementLoadingCount();
          this.notificationService.sendNotification('success', NotificationEnum.SUCCESS);
        }
        await this.router.navigate([this.path]);
      } catch (error : any)  {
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
  }
  onInputUppercase() {
    const value = this.cni.value;
    if (value) {
      this.cni.setValue(value.toUpperCase(), { emitEvent: false });
    }
  }
  getErrors(control: AbstractControl): string[] {
    if (this.isNotValid(control) && control.errors) {
      return Object.keys(control.errors as Object).map((key:string) => this._prefix + key);
    }
    return [];
  }
  isNotValid(control: AbstractControl) {
    return !control.valid && control.touched;
  }

private createForm() {
    return this.formBuilder.group({
      userId: this.formBuilder.control<string | null>(null),
      firstName: this.formBuilder.control<string | null>(null),
      middleName: this.formBuilder.control<string | null>(null),
      lastName: this.formBuilder.control<string | null>(null),
      dateOfBirth: this.formBuilder.control<Date | null>(null),
      placeOfBirth: this.formBuilder.control<string | null>(null),
      cni: this.formBuilder.control<string | null>(null),
      });
  }

  private setValidators() {
    this.firstName.setValidators(Validators.required);
    this.lastName.setValidators(Validators.required);
    this.cni.setValidators(Validators.required);
   this.contactForm()?.setValidators();
   this.addressForm()?.setValidators();
    triggerValidation(this.form);
  }

  private convertFormToModel() {
    return new UserModel(
      this.userId.value,
      this.firstName.value,
      this.middleName.value,
      this.lastName.value,
      this.dateOfBirth.value,
      this.placeOfBirth.value,
      this.cni.value,
      this.convertContactToContactModel(),
      this.convertAddressToAddressModel(),
      null,
      this.createdBy,
      this.updatedBy,
      null,
      this.organizationId
    );
  }
  private convertContactToContactModel() {
    return new Contact(
      this.contactForm()?.phone.value,
      this.contactForm()?.email.value,
      this.contactForm()?.mainMobilePhone.value,
      this.contactForm()?.secondMobilePhone.value
    )
  }
  private convertAddressToAddressModel() {
    return new Address(
      CountryEnum.CODE,
      CountryEnum.NAME,
      this.addressForm()?.region.value,
      this.addressForm()?.regionName.value,
      this.addressForm()?.department.value,
      this.addressForm()?.departmentName.value,
      this.addressForm()?.city.value,
      this.addressForm()?.cityName.value,
      this.addressForm()?.streetDistrict.value,
    )
  }
  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if(json){
      const sessionModel =  JSON.parse(json) as SessionModel;
      this.createdBy = sessionModel.userId;
      this.updatedBy = sessionModel.userId;
      this.organizationId = sessionModel.organizationId;
    }
  }

  private populateForm(userData: UserModel){
    this.userId.setValue(userData.userId);
    this.firstName.setValue(userData.firstName);
    this.middleName.setValue(userData.middleName);
    this.lastName.setValue(userData.lastName);
    this.dateOfBirth.setValue(userData.dateOfBirth);
    this.placeOfBirth.setValue(userData.placeOfBirth);
    this.cni.setValue(userData.cni);
    this.countryService.setContact(userData.contact);
    this.countryService.setAddress(userData.address);

  }
}
