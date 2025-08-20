import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import {NgIf} from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import {MatError} from '@angular/material/form-field';


@Component({
  selector: 'app-form-control-errors',
  standalone: true,
  imports: [
    TranslateModule,
    NgIf,
    MatError
  ],
  templateUrl: './form-control-errors.component.html'
})
export class FormControlErrorsComponent {
  @Input() control!: AbstractControl | null;
  @Input() errorPrefix: string = 'app.form.errors.';

  get errorKeys(): string[] {
    if (!this.control || !this.control.errors || (!this.control.touched && !this.control.dirty)) {
      return [];
    }
    return Object.keys(this.control.errors);
  }
}
