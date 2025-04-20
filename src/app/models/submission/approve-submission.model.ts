import {ApprovalDataModel} from './approval-data.model';

export class ApproveSubmissionModel {
  public  grantRequestId: string | null;
  public  producerId: string | null;
  public  producerCin: string | null;
  public  producerFullName: string | null;
  public approval: ApprovalDataModel | null;
  public reason: string | null;
  public processedBy: string | null;


  constructor(grantRequestId: string | null = null, producerId: string | null = null, producerCin: string | null = null, producerFullName: string | null = null, approval: ApprovalDataModel | null = null, reason: string | null = null, processedBy: string | null = null) {
    this.grantRequestId = grantRequestId;
    this.producerId = producerId;
    this.producerCin = producerCin;
    this.producerFullName = producerFullName;
    this.approval = approval;
    this.reason = reason;
    this.processedBy = processedBy;
  }
}
