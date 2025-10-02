import {Component, inject, OnInit} from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogConfig,
  MatDialogContent,
  MatDialogRef
} from '@angular/material/dialog';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {TranslateModule} from '@ngx-translate/core';
import {MatButton} from '@angular/material/button';

@Component({
  selector: 'app-confirmation2',
  imports: [
    MatCard,
    MatCardTitle,
    MatCardHeader,
    MatCardActions,
    MatButton,
    MatDialogActions,
    MatCardContent,
    MatDialogContent,
    TranslateModule
  ],
  templateUrl: './confirmation.component.html',
  standalone: true,
  styleUrl: './confirmation.component.scss'
})
export class ConfirmationComponent implements OnInit{

  data = inject<string>(MAT_DIALOG_DATA);
  dialogRef = inject<MatDialogRef<ConfirmationComponent>>(MatDialogRef);
  confirmationMessage!: string;

  ngOnInit(): void {
    this.confirmationMessage = this.data;
  }

  onCancel() {
    this.dialogRef.close();
  }

  onValidate() {
    this.dialogRef.close(true);
  }
}

export function openConfirmationModal(dialog: MatDialog, data: string) {
  const config = new MatDialogConfig();
  config.disableClose = true;
  config.autoFocus = true;
  config.data = data;
  const dialogRef = dialog.open(ConfirmationComponent, config);
  return dialogRef.afterClosed();
}
