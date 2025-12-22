import {Component, inject} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {AccountService} from '../../shared/services/account/account.service';
import {MatMenuModule} from '@angular/material/menu';
import {MatButtonModule} from '@angular/material/button';
import {MatIcon, MatIconModule} from '@angular/material/icon';
import {TranslateModule} from '@ngx-translate/core';


@Component({
  selector: 'app-direction-header',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatIcon,
    MatMenuModule,
    MatButtonModule,
    MatIconModule,
    TranslateModule
  ],
  templateUrl: './direction-header.component.html',
  standalone: true,
  styleUrl: './direction-header.component.scss'
})
export class DirectionHeaderComponent {
  accountService = inject(AccountService);
  isLoggedIn = this.accountService.isLoggedIn;

  async onLogout() {
    await this.accountService.logout();
  }

}
