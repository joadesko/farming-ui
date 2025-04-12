import {PointModel} from './point.model';

export class FieldModel {
  constructor(public uui: string, public name: string, public verified: boolean, public area: Set<PointModel>) {}
}
