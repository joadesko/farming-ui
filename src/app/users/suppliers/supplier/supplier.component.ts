import {Component} from '@angular/core';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort, MatSortHeader} from '@angular/material/sort';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardFooter,
  MatCardHeader,
  MatCardTitle
} from '@angular/material/card';
import {MatTooltip} from '@angular/material/tooltip';
import {MatMiniFabButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatNoDataRow,
  MatRow,
  MatRowDef,
  MatTable
} from '@angular/material/table';
import {DatePipe} from '@angular/common';
import {LoadingService} from '../../../shared/services/loading/loading.service';
import {
  LoadingContainerComponent
} from "../../../shared/loading-container/loading-container/loading-container.component";
import {TranslateModule} from "@ngx-translate/core";
import {AgentsComponent} from '../../../agents/agents.component';

@Component({
  selector: 'app-supplier',
    imports: [
        MatCard,
        MatCardHeader,
        MatCardActions,
        MatTooltip,
        MatMiniFabButton,
        MatCardContent,
        MatIcon,
        MatCardTitle,
        MatTable,
        MatHeaderCell,
        MatCell,
        MatHeaderRow,
        MatRow,
        MatNoDataRow,
        MatHeaderRowDef,
        MatRowDef,
        MatHeaderCellDef,
        MatCellDef,
        MatColumnDef,
        MatSort,
        MatCardFooter,
        MatPaginator,
        DatePipe,
        MatSortHeader,
        LoadingContainerComponent,
        TranslateModule
    ],
  templateUrl: './supplier.component.html',
  standalone: true,
  styleUrl: './supplier.component.scss',
  providers: [LoadingService]
})
export class SupplierComponent extends AgentsComponent {
  private userType = 'suppliers';

}

