import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {Transform} from 'class-transformer';
import {formatToLocalDateFn, parseISODateFn} from '../../shared/converter/dateConvert';
import {UserModel} from '../user/user.model';

export class AgentModel extends UserModel {
  public agentTypeId: number | null;


  constructor(userId: string | null, firstName: string | null, lastName: string | null, dateOfBirth: Date | null, placeOfBirth: string | null, cni: string | null, contact: Contact | null, agentTypeId: number | null, address: Address | null, createdBy: string | null, updatedBy: string | null) {
   super(userId, firstName, lastName, dateOfBirth, placeOfBirth, cni, contact, address, createdBy, updatedBy)
    this.agentTypeId = agentTypeId;
  }
}





