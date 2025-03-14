import { Component } from '@angular/core';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {LoginComponent} from '../login/login.component';
import {SignUpComponent} from '../sign-up/sign-up.component';

@Component({
  selector: 'app-account',
  imports: [
    MatTab,
    LoginComponent,
    SignUpComponent,
    MatTabGroup
  ],
  templateUrl: './account.component.html',
  standalone: true,
  styleUrl: './account.component.scss'
})
export class AccountComponent {
  selectedIndex : number | null = null;

  onChangeTab() {
    this.selectedIndex = 0;
  }
}
