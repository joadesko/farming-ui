import {inject, Injectable} from '@angular/core';
import {MatSnackBar} from '@angular/material/snack-bar';
import {NotificationEnum} from '../../enum/notification.enum';

@Injectable(
  {
    providedIn: 'root'
  }
)
export class NotificationService {
  private snackBar = inject(MatSnackBar);

  public sendNotification = (message: string, notificationEnum: NotificationEnum) => {
    this.snackBar.open(
      message, 'X', {
        duration: 5000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: [notificationEnum],
      });

  }
}
