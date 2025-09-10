import {UserModel} from '../user/user.model';
import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {FieldModel} from './field.model';

export class ProducerModel extends UserModel {
  public fields: FieldModel[] | null;
  constructor(userId: string | null,
              firstName: string | null, middleName: string | null,
              lastName: string | null, dateOfBirth: Date | null,
              placeOfBirth: string | null, cni: string | null,
              contact: Contact | null,
              address: Address | null,
              createdBy: string | null,
              updatedBy: string | null,
              lastModified: Date | null,
              fields: FieldModel[] | null,
  ) {
    super(userId, firstName, lastName, dateOfBirth, placeOfBirth, cni, contact, address, createdBy, updatedBy);
    this.fields = fields;
  }
}
