import {SortDirection} from '@angular/material/sort';

export enum SupplierColumnEnum {
  FIRST_NAME = 'FIRST_NAME',
  LAST_NAME = 'LAST_NAME'
}

export class  CompanySupplierParamsModel {
  constructor(
    public sortColumn: SupplierColumnEnum = SupplierColumnEnum.LAST_NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}

export class CompanySupplierCriteriaModel {
  constructor(
    public companyId: number | null = null
  ) {}
}
