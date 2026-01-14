import {Contact} from '../contact.model';
import {Address} from '../address.model';

export class DirectionModel {
  constructor(public id: number | null = null,
              public acronym: string | null = null,
              public name: string | null = null,
              public contact: Contact | null,
              public address: Address | null) {}
}
