import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {SddrDepartmentModel} from './sddr-department.model';

export class SddrModel  {
  constructor(public id: number | null = null,
              public name: string | null = null,
              public contact: Contact | null = null,
              public address: Address | null = null,
              public departments: SddrDepartmentModel[] | null  = null) {
  }
}

