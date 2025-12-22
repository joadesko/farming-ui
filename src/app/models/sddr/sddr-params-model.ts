import {SortDirection} from '@angular/material/sort';

export enum SddrColumnEnum {
  NAME = 'NAME'
}

export class SddrParamsModel {
  constructor(
    public sortColumn: SddrColumnEnum = SddrColumnEnum.NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 7,
  ) {}
}
