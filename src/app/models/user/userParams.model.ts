import {SortDirection} from '@angular/material/sort';

export enum UserColumnEnum {
  FIRST_NAME = 'FIRST_NAME',
  LAST_NAME = 'LAST_NAME'
}

export class UserParamsModel {
  constructor(
    public sortColumn: UserColumnEnum = UserColumnEnum.FIRST_NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}
