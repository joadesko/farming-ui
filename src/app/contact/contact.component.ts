import {Component, inject, OnInit} from '@angular/core';
import {
  AbstractControl,
  ControlContainer,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {TranslateModule} from '@ngx-translate/core';

import {MatError, MatFormField, MatLabel, MatPrefix} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {CountryService} from '../shared/services/country/country.service';
import {Contact} from '../models/contact.model';
import {NgxMaskDirective, provideNgxMask} from 'ngx-mask'

@Component({
  selector: 'app-contact',
  imports: [
    FormsModule,
    MatFormField,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
    MatError,
    MatPrefix,
    TranslateModule,
    NgxMaskDirective
  ],
  templateUrl: './contact.component.html',
  standalone: true,
  styleUrl: './contact.component.scss',
  providers: [provideNgxMask()]
})
export class ContactComponent implements OnInit{
  private formBuilder = inject(FormBuilder);
  private parentControl = inject(ControlContainer);
  parentFormGroup= this.parentControl.control as FormGroup;
  contactFormGroup = this.createContactFormGroup();
  private countryService = inject(CountryService);
  private  _prefix: string = "app.user.form.errors.";


  ngOnInit(): void {
    this.parentFormGroup = this.parentControl.control as FormGroup;
    this.parentFormGroup.addControl('contact', this.contactFormGroup);
    const contactData = this.countryService.getContact();
    if (contactData != null) {
      this.populateFormData(contactData);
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

  get mainMobilePhone() {
    return this.contactFormGroup.controls.mainMobilePhone;
  }

  get secondMobilePhone() {
    return this.contactFormGroup.controls.secondMobilePhone;
  }

  get phone() {
    return this.contactFormGroup.controls.phone;
  }

  get email() {
    return this.contactFormGroup.controls.email;
  }

  setValidators() {
    this.mainMobilePhone.setValidators(Validators.required);
  }

  private createContactFormGroup() {
    return this.formBuilder.group({
      mainMobilePhone: this.formBuilder.control<string | null>(null),
      secondMobilePhone: this.formBuilder.control<string | null>(null),
      phone: this.formBuilder.control<string | null>(null),
      email: this.formBuilder.control<string | null>(null),
    });
  }

  private populateFormData(contact: Contact) {
      this.mainMobilePhone.setValue(contact.mainMobilePhone);
      this.secondMobilePhone.setValue(contact.secondMobilePhone);
      this.phone.setValue(contact.phone);
      this.email.setValue(contact.email);
  }

}
