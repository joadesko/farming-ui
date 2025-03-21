import {SortDirection} from '@angular/material/sort';

export enum CampaignColumnEnum {
  NAME = 'NAME'
}

export class CampaignParamsModel {
  constructor(
    public sortColumn: CampaignColumnEnum = CampaignColumnEnum.NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}
