import {Component, input} from '@angular/core';
import {NgIf} from '@angular/common';
import {MatIcon} from '@angular/material/icon';
import {TranslateModule, TranslatePipe, TranslateService} from '@ngx-translate/core';
import {MatCardModule} from '@angular/material/card';

export class IFormGlobalError {
  public error: string;
  public translateParam: {};
  constructor(error: string, translateParam: {} = {}) {
    this.error = error;
    this.translateParam = translateParam;
  }
}

@Component({
  selector: 'app-form-global-errors',
  imports: [
    NgIf,
    MatIcon,
    MatCardModule,
    TranslateModule
  ],
  templateUrl: './form-global-errors.component.html',
  standalone: true,
  styleUrl: './form-global-errors.component.scss'
})
export class FormGlobalErrorsComponent {
 readonly errors = input<IFormGlobalError[]>([]);
}
