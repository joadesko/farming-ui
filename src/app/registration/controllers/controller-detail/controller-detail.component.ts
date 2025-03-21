import {Component, ErrorHandler, inject, OnInit, viewChild} from '@angular/core';
import {AbstractControl, FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {UserService} from '../../../shared/services/user/user.service';
import {MessagesService} from '../../../messages/messages.service';
import {CountryService} from '../../../shared/services/country/country.service';
import {ContactComponent} from '../../../contact/contact.component';
import {AddressComponent} from '../../../address/address.component';
import {UserModel} from '../../../models/user/user.model';
import {ActivatedRoute, Router} from '@angular/router';
import {triggerValidation} from '../../../shared/utils/formUtils';
import {Contact} from '../../../models/contact.model';
import {Address} from '../../../models/address.model';
import {USER_STORAGE_KEY} from '../../../models/account/login.model';
import {SessionModel} from '../../../models/account/session.model';
import {CustomDateFnsModule} from '../../../shared/material/custom-date-fns.module';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {MatIconModule} from '@angular/material/icon';
import {MatButton} from '@angular/material/button';
import {UserTypeEnum} from '../../../models/user/userParams.model';

@Component({
  selector: 'app-controller-detail',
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
    MatButton
  ],
  templateUrl: './controller-detail.component.html',
  standalone: true,
  styleUrl: './controller-detail.component.scss'
})
export class ControllerDetailComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandler);
  private userService = inject(UserService);
  private messageService = inject(MessagesService);
  private countryService = inject(CountryService);
  form = this.createForm();
  contactForm = viewChild<ContactComponent>("contact");
  addressForm = viewChild<AddressComponent>("address");
  private createdBy: string | null = null;
  private updatedBy: string | null = null;
  private organizationId: number | null = null;
  private userData!: UserModel;


  //errors: IFormGlobalError[] = [];

  private route = inject(ActivatedRoute);
  private router = inject(Router);


  ngOnInit(): void {
    this.getUserSessionData();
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
    await this.router.navigate(['/controllers']);
  }

  async save() {
    //this.errors = [];
    this.messageService.clearMessage();
    this.setValidators();
    if (this.form.valid) {
      try {
        const controller = this.convertFormToModel();
        if (controller.userId != null) {
          await this.userService.updateUser(controller);
        } else {
          await this.userService.saveUser(controller, UserTypeEnum.CONTROLLER);
        }
        await this.router.navigate(['/controllers']);
      } catch (error) {
        console.log(error);
        this.messageService.showMessage(
          "Erreur lors de la création du contrôleur.",
          "error"
        )
      }
    } else {
      this.messageService.showMessage(
        "Le formulaire est invalide. Veuillez corriger les champs en erreur.",
        "error"
      )
      //this.errors.unshift(new IFormGlobalError('error'));
    }
  }

  getErrors(control: AbstractControl): string[] {
    if (this.isNotValid(control) && control.errors) {
      return Object.keys(control.errors as Object).map((key:string) => 'Ce champ est obligatoire.');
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
      this.addressForm()?.countryData?.code,
      this.addressForm()?.countryData?.name,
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

  private populateForm(userData: UserModel) {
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

