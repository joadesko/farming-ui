import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {Transform} from 'class-transformer';
import {formatToLocalDateFn, parseISODateFn} from '../../shared/converter/dateConvert';
import {UserModel} from '../user/user.model';

export class AgentPageModel extends UserModel {
  public agentTypeId: number | null;
  public agentType: string | null;


  constructor(userId: string | null, firstName: string | null, lastName: string | null, dateOfBirth: Date | null, placeOfBirth: string | null, cni: string | null, contact: Contact | null,  address: Address | null, createdBy: string | null, updatedBy: string | null, agentTypeId: number | null, agentType: string | null) {
   super(userId, firstName, lastName, dateOfBirth, placeOfBirth, cni, contact, address, createdBy, updatedBy)
    this.agentTypeId = agentTypeId;
    this.agentType = agentType;
  }
}

export class AgentCriteriaModel {
  constructor(
    public agentTypeId: number | null = null
  ) {}
}





