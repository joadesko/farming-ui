import {Component, inject, OnInit} from '@angular/core';
import {CustomDateFnsModule} from '../shared/material/custom-date-fns.module';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {MatFormField, MatFormFieldModule, MatLabel} from '@angular/material/form-field';
import {MatInput, MatInputModule} from '@angular/material/input';
import {MatIconModule} from '@angular/material/icon';
import {TranslateModule} from '@ngx-translate/core';
import {LoadingService} from '../shared/services/loading/loading.service';
import {UserService} from '../shared/services/user/user.service';
import {USER_STORAGE_KEY} from '../models/account/login.model';
import {SessionModel} from '../models/account/session.model';
import {UserModel} from '../models/user/user.model';
import {MatButtonModule} from '@angular/material/button';
import {MatDialog} from '@angular/material/dialog';
import {openChangePasswordModal} from '../account/change-password/change-password.component';
import {NotificationService} from '../shared/services/notification/notification.service';
import {NotificationEnum} from '../shared/enum/notification.enum';

@Component({
  selector: 'app-profile',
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
    TranslateModule,
    MatButtonModule,
  ],
  templateUrl: './profile.component.html',
  standalone: true,
  styleUrl: './profile.component.scss',
  providers: [LoadingService]
})
export class ProfileComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private notificationService = inject(NotificationService);


  form = this.createForm();

  ngOnInit() {
    this.getUserProfileData();
    this.form.disable();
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
      mainMobilePhone: this.formBuilder.control<string | undefined |null>(null),
      secondMobilePhone: this.formBuilder.control<string | undefined |null>(null),
      phone: this.formBuilder.control<string | undefined |null>(null),
      email: this.formBuilder.control<string | undefined |null>(null),
      regionName: this.formBuilder.control<string | undefined |null>(null),
      departmentName: this.formBuilder.control<string | undefined |null>(null),
      cityName: this.formBuilder.control<string | undefined |null>(null),
      streetDistrict: this.formBuilder.control<string | undefined |null>(null),
    });
  }

  private getUserProfileData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if (json) {
      const sessionModel = JSON.parse(json) as SessionModel;
      this.userService.getUserById(sessionModel.userId).then(
        (user: UserModel) => {
          this.populateForm(user);
        }
      );
    }
  }

  private populateForm(userData: UserModel) {
    this.form.controls.userId.setValue(userData.userId);
    this.form.controls.firstName.setValue(userData.firstName);
    this.form.controls.middleName.setValue(userData.middleName);
    this.form.controls.lastName.setValue(userData.lastName);
    this.form.controls.dateOfBirth.setValue(userData.dateOfBirth);
    this.form.controls.placeOfBirth.setValue(userData.placeOfBirth);
    this.form.controls.cni.setValue(userData.cni);
    this.form.controls.regionName.setValue(userData.address?.region);
    this.form.controls.departmentName.setValue(userData.address?.department);
    this.form.controls.cityName.setValue(userData.address?.city);
    this.form.controls.streetDistrict.setValue(userData.address?.streetDistrict);
    this.form.controls.mainMobilePhone.setValue(userData.contact?.mainMobilePhone);
    this.form.controls.secondMobilePhone.setValue(userData.contact?.secondMobilePhone);
    this.form.controls.phone.setValue(userData.contact?.phone);
    this.form.controls.email.setValue(userData.contact?.email);

  }

  onChangePassword() {
    openChangePasswordModal(this.dialog, this.form.controls.userId.value)
      .subscribe((value) => {
        if (value) {
          this.notificationService.sendNotification('success', NotificationEnum.SUCCESS);
        }
      });
  }
}
