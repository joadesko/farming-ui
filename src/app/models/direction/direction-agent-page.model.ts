import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {UserModel} from '../user/user.model';

export class DirectionAgentPageModel extends UserModel {
  public directionId: number | null;
  public agentTypeId: number | null;
  public agentType: string | null;


  constructor(directionId: number | null, userId: string | null, firstName: string | null, lastName: string | null, cni: string | null, contact: Contact | null, createdBy: string | null, updatedBy: string | null, agentTypeId: number | null, agentType: string | null) {
    super(userId, firstName, lastName, cni, contact, createdBy, updatedBy)
    this.directionId = directionId;
    this.agentTypeId = agentTypeId;
    this.agentType = agentType;
  }
}

export class DirectionAgentCriteriaModel {
  constructor(
    public directionId: number | null = null,
    public agentTypeId: number | null = null
  ) {}
}





