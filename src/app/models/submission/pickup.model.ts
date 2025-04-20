import {Address} from '../address.model';

export class PickupModel {
  constructor(public name: string | null = null, public address: Address | null = null) {}
}
