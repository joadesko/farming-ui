import { Component } from '@angular/core';
import {MaterialModule} from '../../material/material.module';
import {RouterLink, RouterLinkActive} from '@angular/router';


@Component({
  selector: 'app-header',
  imports: [MaterialModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  standalone: true,
  styleUrl: './header.component.scss'
})
export class HeaderComponent {

}
