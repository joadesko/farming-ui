import {SortDirection} from '@angular/material/sort';

export enum AgentColumnEnum {
  FIRST_NAME = 'FIRST_NAME',
  LAST_NAME = 'LAST_NAME'
}

export class AgentParamsModel {
  constructor(
    public sortColumn: AgentColumnEnum = AgentColumnEnum.FIRST_NAME,
    public order: SortDirection = 'asc',
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}
