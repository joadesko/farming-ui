import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {UserModel} from '../user/user.model';

export class DirectionAgentModel extends UserModel {
  public directionId: number | null;
  public agentTypeId: number | null;


  constructor(directionId: number| null = null, agentTypeId: number | null = null, userId: string | null = null, firstName: string | null = null, lastName: string | null = null, cni: string | null = null, contact: Contact | null = null, createdBy: string | null = null, updatedBy: string | null = null) {
   super(userId, firstName, lastName, cni, contact, createdBy, updatedBy)
    this.directionId = directionId;
    this.agentTypeId = agentTypeId;
  }
}



