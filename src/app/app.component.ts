import 'reflect-metadata';
import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {DirectionHeaderComponent} from './menu/direction-header/direction-header.component';
import {Subscription} from 'rxjs';
import {APP_LOCALE_FR, AppConfigService} from './shared/services/app-config/app-config.service';
import {TranslateService, TranslationChangeEvent} from '@ngx-translate/core';
import {USER_STORAGE_KEY} from './models/account/login.model';
import {SessionModel} from './models/account/session.model';
import {ProfileEnum} from './models/enums/profile.enum';
import {SddrHeaderComponent} from './menu/sddr-header/sddr-header.component';
import {CompanyHeaderComponent} from './menu/company-header/company-header.component';
import {OtherProfileHeaderComponent} from './menu/other-profile-header/other-profile-header.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DirectionHeaderComponent, SddrHeaderComponent, CompanyHeaderComponent, OtherProfileHeaderComponent],
  templateUrl: './app.component.html',
  standalone: true,
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  private appConfigService = inject(AppConfigService);
  private translateService = inject(TranslateService);
  private profileCode!: string;
  private readonly directionProfile = [ProfileEnum.DIRECTION_SUPER_ADMIN, ProfileEnum.DIRECTION_ADMIN, ProfileEnum.DIRECTION_USER];
  private readonly sddrProfile = [ProfileEnum.SDDR_SUPER_ADMIN, ProfileEnum.SDDR_ADMIN, ProfileEnum.SDDR_USER];
  private readonly companyProfile = [ProfileEnum.SUPPLIER_COMPANY_ADMIN, ProfileEnum.SUPPLIER_ADMIN];

  ngOnInit(): void {
    this.getUserSessionData();
    this.subscriptions.push(
      this.translateService.onLangChange.subscribe((event: TranslationChangeEvent) => document.documentElement.setAttribute('lang', event.lang)));
    this.appConfigService.setCurrentLanguage(APP_LOCALE_FR);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(subscription => subscription.unsubscribe());
  }

  isDirectionUser() {
    return this.directionProfile.includes(this.profileCode as ProfileEnum);
  }
  isSddrUser() {
    return this.sddrProfile.includes(this.profileCode as ProfileEnum);
  }

  isSupplier() {
    return this.companyProfile.includes(this.profileCode as ProfileEnum);
  }

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if(json){
      const sessionModel =  JSON.parse(json) as SessionModel;
      this.profileCode = sessionModel.profileCode;
    }
  }
}
