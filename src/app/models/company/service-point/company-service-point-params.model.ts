import {SortDirection} from '@angular/material/sort';

export enum ServicePointColumnEnum {
  NAME = 'NAME'
}

export class  ServicePointParamsModel {
  constructor(
    public sortColumn: ServicePointColumnEnum = ServicePointColumnEnum.NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}

export class ServicePointCriteriaModel {
  constructor(
    public companyId: number | null = null
  ) {}
}
