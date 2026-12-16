import {Contact} from '../contact.model';
import {UserModel} from '../user/user.model';

export class SddrAgentModel extends UserModel {
  public sddrId: number | null;
  public agentTypeId: number | null;


  constructor(sddrId: number| null = null, agentTypeId: number | null = null, userId: string | null = null, firstName: string | null = null, lastName: string | null = null, cni: string | null = null, contact: Contact | null = null, createdBy: string | null = null, updatedBy: string | null = null) {
   super(userId, firstName, lastName, cni, contact, createdBy, updatedBy)
    this.sddrId = sddrId;
    this.agentTypeId = agentTypeId;
  }
}
