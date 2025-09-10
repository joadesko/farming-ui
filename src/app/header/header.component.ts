import {Component, inject, OnInit} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {AccountService} from '../shared/services/account/account.service';
import {MatMenuModule} from '@angular/material/menu';
import {MatButtonModule} from '@angular/material/button';
import {MatIcon, MatIconModule} from '@angular/material/icon';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {CompanyProfileEnum} from '../models/enums/company-profile.enum';
import {InternalProfileEnum} from '../models/enums/internal-profile.enum';
import {USER_STORAGE_KEY} from '../models/account/login.model';
import {SessionModel} from '../models/account/session.model';
import {RootProfileEnum} from '../models/enums/root-profile.enum';


@Component({
  selector: 'app-header',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatIcon,
    MatMenuModule,
    MatButtonModule,
    MatIconModule,
    TranslatePipe
  ],
  templateUrl: './header.component.html',
  standalone: true,
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {
  accountService = inject(AccountService);
  isLoggedIn = this.accountService.isLoggedIn;
  private readonly translate = inject(TranslateService);
  private readonly companyProfile = [CompanyProfileEnum.SUPPLIER_COMPANY_ADMIN, CompanyProfileEnum.SUPPLIER_ADMIN];
  private readonly internalProfile = [InternalProfileEnum.INTERNAL_ADMIN, InternalProfileEnum.INTERNAL];
  private readonly rootProfile = [RootProfileEnum.ROOT];
  private profileCode!: string;

  ngOnInit(): void {
    this.getUserSessionData();
  }

  async onLogout() {
    await this.accountService.logout();
  }
  isInternalUser() {
    return this.internalProfile.includes(this.profileCode as InternalProfileEnum);
  }

  isCompanyUser() {
    return this.companyProfile.includes(this.profileCode as CompanyProfileEnum);
  }

  isRootUser() {
    return this.rootProfile.includes(this.profileCode as RootProfileEnum);
  }

  private getUserSessionData() {
    const json = localStorage.getItem(USER_STORAGE_KEY);
    if(json){
      const sessionModel =  JSON.parse(json) as SessionModel;
      this.profileCode = sessionModel.profileCode;
    }
  }


}
