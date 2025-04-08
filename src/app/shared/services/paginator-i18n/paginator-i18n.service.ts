import {inject, Injectable} from '@angular/core';
import {MatPaginator, MatPaginatorIntl} from '@angular/material/paginator';
import {TranslateService} from '@ngx-translate/core';
import {Event} from '@angular/router';

const ITEMS_PER_PAGE = "common.table.paginator.itemsperpage";
const NEXT_PAGE = "common.table.paginator.nextpage";
const PREV_PAGE = "common.table.paginator.previouspage" ;
const FIRST_PAGE = "common.table.paginator.firstpage";
const LAST_PAGE = "common.table.paginator.lastpage";
@Injectable()
export class PaginatorI18nService extends MatPaginatorIntl {
  private translate = inject(TranslateService);

  constructor() {
    super();
    this.translate.onLangChange.subscribe((e: Event) => {
      this.getAndInitTranslations();
    });
    this.getAndInitTranslations();
  }


  public  override getRangeLabel: (page: number, pageSize: number, length: number) => string = (page: number, pageSize: number, length: number) : string => {
      if (length === 0 || pageSize === 0) {
        return `0 / ${length}`;
      }
      length = Math.max(length, 0);

      const startIndex: number = page * pageSize;
      const endIndex: number = startIndex < length ? Math.min(startIndex + pageSize, length) : startIndex + pageSize;
      return `${startIndex + 1} - ${endIndex} / ${length}`;
  }

  public getAndInitTranslations(): void {
    this.translate.get([ITEMS_PER_PAGE, NEXT_PAGE, PREV_PAGE, FIRST_PAGE, LAST_PAGE]).subscribe((translation: any) => {
      this.itemsPerPageLabel = translation[ITEMS_PER_PAGE];
      this.nextPageLabel = translation[NEXT_PAGE];
      this.previousPageLabel = translation[PREV_PAGE];
      this.firstPageLabel = translation[FIRST_PAGE];
      this.lastPageLabel = translation[LAST_PAGE];

      this.changes.next();
    });
  }

}
