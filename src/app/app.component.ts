import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {MaterialModule} from '../material/material.module';
import {HeaderComponent} from './header/header.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MaterialModule, HeaderComponent],
  templateUrl: './app.component.html',
  standalone: true,
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'adi-farming-app';
}
