import {SortDirection} from '@angular/material/sort';

export enum ProducerColumnEnum {
  FIRST_NAME = 'FIRST_NAME',
  LAST_NAME = 'LAST_NAME'
}

export class ProducerParamsModel {
  constructor(
    public sortColumn: ProducerColumnEnum = ProducerColumnEnum.LAST_NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}
