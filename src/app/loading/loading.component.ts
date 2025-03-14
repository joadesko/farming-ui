import {Component, inject, Signal} from "@angular/core";
import {MatProgressSpinner} from "@angular/material/progress-spinner";
import {LoadingService} from "./loading.service";

@Component({
  selector: "loading",
  templateUrl: "./loading.component.html",
  styleUrls: ["./loading.component.scss"],
  standalone: true,
  imports: [MatProgressSpinner]
})
export class LoadingIndicatorComponent {
  loadingService = inject(LoadingService);

  loading = this.loadingService.loading;

}
