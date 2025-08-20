import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {Transform} from 'class-transformer';
import {formatToLocalDateFn, parseISODateFn} from '../../shared/converter/dateConvert';

export class UserModel {
  public userId: string | null;
  public firstName: string | null;
  public lastName: string | null;
  @Transform(parseISODateFn, {toClassOnly: true})
  @Transform(formatToLocalDateFn, {toPlainOnly: true})
  public dateOfBirth: Date | null;
  public placeOfBirth: string | null;
  public cni: string | null;
  public contact: Contact | null;
  public address: Address | null;
  public createdBy: string | null;
  public updatedBy: string | null;


  constructor(userId: string | null, firstName: string | null, lastName: string | null, dateOfBirth: Date | null, placeOfBirth: string | null, cni: string | null, contact: Contact | null, address: Address | null, createdBy: string | null, updatedBy: string | null) {
    this.userId = userId;
    this.firstName = firstName;
    this.lastName = lastName;
    this.dateOfBirth = dateOfBirth;
    this.placeOfBirth = placeOfBirth;
    this.cni = cni;
    this.contact = contact;
    this.address = address;
    this.createdBy = createdBy;
    this.updatedBy = updatedBy;
  }
}





