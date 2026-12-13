import {Contact} from '../contact.model';
import {Address} from '../address.model';

export interface SddrAgentModel {
  sddrId: number;
  userId: string | null;
  firstName: string | null;
  lastName: string | null;
  cni: string | null;
  contact: Contact | null;
  agentTypeId: number | null;
  agentType?: string | null;
  dateOfBirth?: string | null;
  placeOfBirth?: string | null;
  address?: Address | null;
  accountLocked?: boolean | null;
  createdBy?: string | null;
  updatedBy?: string | null;
}