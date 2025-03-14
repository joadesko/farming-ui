import {Component, ErrorHandler, inject, OnInit, ViewChild} from '@angular/core';
import {UserModel} from '../../models/user/user.model';
import {ActivatedRoute} from '@angular/router';
import {FormBuilder, FormControl, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators} from '@angular/forms';
import {CountryService} from '../../shared/services/country/country.service';
import {UserService} from '../../shared/services/user/user.service';
import {MessagesService} from '../../messages/messages.service';
import {CountryModel} from '../../models/country/country.model';
import {RegionModel} from '../../models/country/region.model';
import {DepartmentModel} from '../../models/country/department.model';
import {CityModel} from '../../models/country/city.model';
import {CountryEnum} from '../../models/country/country.enum';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {CustomDateFnsModule} from '../../shared/material/custom-date-fns.module';

import {
  MatDatepicker,
  MatDatepickerInput, MatDatepickerModule,
  MatDatepickerToggle
} from '@angular/material/datepicker';
import {MatIconModule} from '@angular/material/icon';



interface ContactForm {
  phone: FormControl<string | null>;
  email: FormControl<string | null>;
  mainMobilePhone: FormControl<string | null>;
  secondMobilePhone: FormControl<string | null>;
}

interface AddressForm {
  countryCode: FormControl<string | null>;
  country: FormControl<string | null>;
  regionCode: FormControl<number | null>;
  region: FormControl<string | null>;
  departmentCode: FormControl<number | null>;
  department: FormControl<string | null>;
  cityCode: FormControl<number | null>;
  city: FormControl<string | null>;
  streetDistrict: FormControl<string | null>;
}

interface UserForm {
  userId: FormControl<string | null>;
  firstName: FormControl<string | null>;
  middleName: FormControl<number | null>;
  lastName: FormControl<string | null>;
  dateOfBirth: FormControl<Date | null>;
  placeOfBirth: FormControl<string | null>;
  cni: FormControl<string | null>;
  contact: FormGroup<ContactForm>;
  address: FormGroup<AddressForm>;
}

@Component({
  selector: 'app-user-detail',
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
    MatIconModule
  ],
  templateUrl: './agent-detail.component.html',
  standalone: true,
  styleUrl: './agent-detail.component.scss'
})
export class AgentDetailComponent implements OnInit{
  private formBuilder = inject(FormBuilder);
  private errorHandler = inject(ErrorHandler);
  private countryService = inject(CountryService);
  private userService = inject(UserService);
  private messageService = inject(MessagesService);
  @ViewChild(FormGroupDirective) private formGroupDirective: FormGroupDirective | null = null;

  form: FormGroup<UserForm> = this.createForm();
  country!: CountryModel;
  regions: RegionModel[] = [];
  departments: DepartmentModel[] = [];
  cities: CityModel[] = [];


  agentModel! : UserModel;
   route = inject(ActivatedRoute);

  ngOnInit(): void {
  console.log(this.route.snapshot.params);
  console.log(this.route.snapshot.params['id']);
  console.log(this.route.snapshot.data);
  console.log(this.route.snapshot.data["agent"]);
  this.loadCountryData();
  }

  getUserId(){
    return this.form.controls.userId;
  }
  get firstName(){
    return this.form.controls.firstName;
  }
  get middleName(){
    return this.form.controls.middleName;
  }
  get lastName(){
    return this.form.controls.lastName;
  }
  get dateOfBirth(){
    return this.form.controls.dateOfBirth;
  }
  get placeOfBirth(){
    return this.form.controls.dateOfBirth;
  }
  get cin(){
    return this.form.controls.cni;
  }

  private async loadCountryData() {
    try {
      this.country = await this.countryService.getCountryData(CountryEnum.SENEGAL);
      this.regions = this.country?.regions ?? [];
      console.log(this.regions);
      console.log(this.country);
    } catch (error) {
      this.messageService.showMessage(`Error during loading country data!`, "error")
      console.error(error);
    }
  }

private createForm() {
    return this.formBuilder.group<UserForm>({
      userId: this.formBuilder.control(null),
      firstName: this.formBuilder.control(null),
      middleName: this.formBuilder.control(null),
      lastName: this.formBuilder.control(null),
      dateOfBirth: this.formBuilder.control(null),
      placeOfBirth: this.formBuilder.control(null),
      cni: this.formBuilder.control(null),
      contact: this.formBuilder.group({} as ContactForm),
      address: this.formBuilder.group({} as AddressForm),
      });
  }

  private setValidators() {
    this.firstName.setValidators(Validators.required);
    this.lastName.setValidators(Validators.required);
  }

}
