import {SortDirection} from '@angular/material/sort';

export enum InternalUserColumnEnum {
  FIRST_NAME = 'FIRST_NAME',
  LAST_NAME = 'LAST_NAME'
}

export class InternalUserParamsModel {
  constructor(
    public sortColumn: InternalUserColumnEnum = InternalUserColumnEnum.LAST_NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}
