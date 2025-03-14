import {Component, inject} from "@angular/core";
import {MessagesService} from "./messages.service";
import {NgClass} from "@angular/common";

@Component({
  selector: 'messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.scss'],
  standalone: true,
  imports: [
    NgClass
  ]
})
export class MessagesComponent {
 messageService = inject(MessagesService);

 message = this.messageService.message;

  protected readonly onclose = onclose;

  onClose() {
    this.messageService.clearMessage()
  }
}
