import {SortDirection} from '@angular/material/sort';

export enum DirectionUserColumnEnum {
  FIRST_NAME = 'FIRST_NAME',
  LAST_NAME = 'LAST_NAME'
}

export class DirectionUserParamsModel {
  constructor(
    public sortColumn: DirectionUserColumnEnum = DirectionUserColumnEnum.LAST_NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}
