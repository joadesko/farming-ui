import { Component } from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {TranslateModule} from '@ngx-translate/core';

@Component({
  selector: 'app-non-available-content',
  imports: [MatIconModule, TranslateModule],
  templateUrl: './non-available-content.component.html',
  standalone: true,
  styleUrl: './non-available-content.component.scss'
})
export class NonAvailableContentComponent {

}
