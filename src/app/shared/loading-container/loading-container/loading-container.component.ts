import {Component, input, TemplateRef} from '@angular/core';
import {
  NonAvailableContentComponent
} from '../../non-available-content/non-available-content/non-available-content.component';
import {MatProgressSpinner} from '@angular/material/progress-spinner';
import {AsyncPipe, NgTemplateOutlet} from '@angular/common';
import {Observable} from 'rxjs';
import {LoadingStatusEnum} from '../../enum/loadingStatus.enum';

@Component({
  selector: 'app-loading-container',
  imports: [
    NonAvailableContentComponent,
    MatProgressSpinner,
    NgTemplateOutlet,
    AsyncPipe
  ],
  templateUrl: './loading-container.component.html',
  standalone: true,
  styleUrl: './loading-container.component.scss'
})
export class LoadingContainerComponent {
  readonly loadingStatus$ = input.required<Observable<LoadingStatusEnum>>();
  readonly templateRef = input<TemplateRef<any> | null>(null);

}
