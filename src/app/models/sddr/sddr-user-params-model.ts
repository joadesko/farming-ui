import {SortDirection} from '@angular/material/sort';

export enum SddrUserColumnEnum {
  FIRST_NAME = 'FIRST_NAME',
  LAST_NAME = 'LAST_NAME'
}

export class SddrUserParamsModel {
  constructor(
    public sortColumn: SddrUserColumnEnum = SddrUserColumnEnum.LAST_NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}
