import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {UserModel} from '../user/user.model';

export class SddrAgentPageModel extends UserModel {
  public sddrId: number | null;
  public agentTypeId: number | null;
  public agentType: string | null;


  constructor(sddrId: number | null, userId: string | null, firstName: string | null, lastName: string | null, cni: string | null, contact: Contact | null, createdBy: string | null, updatedBy: string | null, agentTypeId: number | null, agentType: string | null) {
    super(userId, firstName, lastName, cni, contact, createdBy, updatedBy)
    this.sddrId = sddrId;
    this.agentTypeId = agentTypeId;
    this.agentType = agentType;
  }
}

export class SddrAgentCriteriaModel {
  constructor(
    public sddrId: number | null = null,
    public agentTypeId: number | null = null
  ) {}
}





