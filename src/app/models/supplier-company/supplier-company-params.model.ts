import {SortDirection} from '@angular/material/sort';

export enum SupplierCompanyColumnEnum {
  COMPANY_NAME = 'COMPANY_NAME'
}

export class  SupplierCompanyParamsModel{
  constructor(
    public sortColumn: SupplierCompanyColumnEnum = SupplierCompanyColumnEnum.COMPANY_NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}

export class SupplierCompanyCriteriaModel {
  constructor(
    public companyName: string | null = null,
  ) {}
}
