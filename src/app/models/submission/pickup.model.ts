import {Address} from '../address.model';

export class PickupModel {
  constructor(public name: string | null, public address: Address) {}
}
