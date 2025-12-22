import {Component, inject} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {AccountService} from '../../shared/services/account/account.service';
import {MatMenuModule} from '@angular/material/menu';
import {MatButtonModule} from '@angular/material/button';
import {MatIcon, MatIconModule} from '@angular/material/icon';
import {TranslateModule} from '@ngx-translate/core';

@Component({
  selector: 'app-other-profile-header',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatIcon,
    MatMenuModule,
    MatButtonModule,
    MatIconModule,
    TranslateModule
  ],
  templateUrl: './other-profile-header.component.html',
  standalone: true,
  styleUrl: './other-profile-header.component.scss'
})
export class OtherProfileHeaderComponent {
  accountService = inject(AccountService);
  isLoggedIn = this.accountService.isLoggedIn;

  async onLogout() {
    await this.accountService.logout();
  }

}
