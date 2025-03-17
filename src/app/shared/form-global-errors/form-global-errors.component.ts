import {Component, input} from '@angular/core';
import {NgIf} from '@angular/common';
import {MatIcon} from '@angular/material/icon';

export class IFormGlobalError {
  constructor(public error: string) {
  }
}

@Component({
  selector: 'app-form-global-errors',
  imports: [
    NgIf,
    MatIcon
  ],
  templateUrl: './form-global-errors.component.html',
  standalone: true,
  styleUrl: './form-global-errors.component.scss'
})
export class FormGlobalErrorsComponent {
 readonly errors = input<IFormGlobalError[]>([]);
}
