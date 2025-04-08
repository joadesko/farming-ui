import {inject, Injectable} from '@angular/core';
import {MatSnackBar} from '@angular/material/snack-bar';
import {NotificationEnum} from '../../enum/notification.enum';
import {TranslateService} from '@ngx-translate/core';

@Injectable(
  {
    providedIn: 'root'
  }
)
export class NotificationService {
  private snackBar = inject(MatSnackBar);
  private translateService = inject(TranslateService);

  public sendNotification = (messageTranslationCode: string, notificationEnum: NotificationEnum) => {
    this.translateService.get(messageTranslationCode).subscribe((val) => {
      this.snackBar.open(
        val, 'X', {
          duration: 5000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: [notificationEnum],
        });
    });
  }
}
