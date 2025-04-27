import {inject, Injectable} from '@angular/core';
import {NotificationService} from '../notification/notification.service';
import {Observable, of} from 'rxjs';
import {NotificationEnum} from '../../enum/notification.enum';
import {HttpErrorResponse} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private notificationService = inject(NotificationService);

  handle(error: any): Observable<any[]> {
    console.log(error);
    if (error instanceof HttpErrorResponse && error.status === 401) {
      this.notificationService.sendNotification('common.error.sessionExpiredError', NotificationEnum.ERROR);
    } else {
      this.notificationService.sendNotification('common.error.technicalError', NotificationEnum.ERROR);
    }
    return of([]);
  }
}
