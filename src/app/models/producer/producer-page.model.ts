import {Contact} from '../contact.model';

export class ProducerPageModel {
  constructor(public producerId:string | null, public firstName:string | null, public lastName:string | null,
              public contact: Contact | null, public numberOfFields: number | null, public numberOfVerifiedFields: number | null) {}
}
