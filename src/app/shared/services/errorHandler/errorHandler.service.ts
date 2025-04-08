import {inject, Injectable} from '@angular/core';
import {NotificationService} from '../notification/notification.service';
import {Observable, of} from 'rxjs';
import {NotificationEnum} from '../../enum/notification.enum';

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private notificationService = inject(NotificationService);

  handle(error: any): Observable<any[]> {
    this.notificationService.sendNotification('common.error.technicalError', NotificationEnum.ERROR);
    return of([]);
  }
}
