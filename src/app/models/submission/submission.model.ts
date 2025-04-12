import {Transform} from 'class-transformer';
import {formatToLocalDateFn, formatToStartOfDayFn, parseISODateFn} from '../../shared/converter/dateConvert';
import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {ApprovalDataModel} from './approval-data.model';
import {RequestDataModel} from './request-data.model';

export class SubmissionModel {
  public grantRequestId: string | null;
  public campaignId: string | null;
  public userId: string | null;
  @Transform(parseISODateFn, {toClassOnly: true})
  @Transform(formatToStartOfDayFn, {toPlainOnly: true})
  public grantRequestDate: Date | null;
  public requestData: RequestDataModel | null;
  public grantResponseId: string | null;
  @Transform(parseISODateFn, {toClassOnly: true})
  @Transform(formatToStartOfDayFn, {toPlainOnly: true})
  public approvalDate: Date | null;
  public processedBy: string | null;
  public approvalData: ApprovalDataModel | null;
  public reason: string | null;
  public firstName: string | null;
  public middleName: string | null;
  public lastName: string | null;
  public dateOfBirth: Date | null;
  public placeOfBirth: string | null;
  public cni: string | null;
  public contact: Contact | null;
  public address: Address | null;


  constructor(grantRequestId: string | null, campaignId: string | null, userId: string | null, grantRequestDate: Date | null, requestData: RequestDataModel | null, grantResponseId: string | null, approvalDate: Date | null, processedBy: string | null, approvalData: ApprovalDataModel | null, reason: string | null, firstName: string | null, middleName: string | null, lastName: string | null, dateOfBirth: Date | null, placeOfBirth: string | null, cni: string | null, contact: Contact | null, address: Address | null) {
    this.grantRequestId = grantRequestId;
    this.campaignId = campaignId;
    this.userId = userId;
    this.grantRequestDate = grantRequestDate;
    this.requestData = requestData;
    this.grantResponseId = grantResponseId;
    this.approvalDate = approvalDate;
    this.processedBy = processedBy;
    this.approvalData = approvalData;
    this.reason = reason;
    this.firstName = firstName;
    this.middleName = middleName;
    this.lastName = lastName;
    this.dateOfBirth = dateOfBirth;
    this.placeOfBirth = placeOfBirth;
    this.cni = cni;
    this.contact = contact;
    this.address = address;
  }
}
