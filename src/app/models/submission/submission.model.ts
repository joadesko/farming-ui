import {Type} from 'class-transformer';
import {GrantRequestModel} from './grant-request.model';
import {UserModel} from '../user/user.model';
import {GrantRequestResponseModel} from './grant-request-response.model';
import {FertilizerModel} from './fertilizer.model';
import {CropModel} from './crop.model';

export class SubmissionParamsModel {
  constructor(
    public pageIndex = 0,
    public pageSize = 10,
  ) {}
}
export class SubmissionCriteriaModel {
  constructor(
    public campaignId: number | null = null,
    public submissionStatus: number | null = null
  ) {}
}
export type SubmissionStatusModel = {
  code: number;
  name: string;
}
export class SubmissionModel {
  @Type(() => GrantRequestModel)
  public grantRequest : GrantRequestModel;
  @Type(() => UserModel)
  public producer: UserModel;
  @Type(() => UserModel)
  public suppliers: UserModel[];
  @Type(() => FertilizerModel)
  public fertilizers: FertilizerModel[];
  @Type(() => CropModel)
  public crops: CropModel[];
  @Type(() => GrantRequestResponseModel)
  public grantResponse: GrantRequestResponseModel | null;

  constructor(grantRequestDTO: GrantRequestModel, producer: UserModel, suppliers: UserModel[], crops: CropModel[], fertilizers: FertilizerModel[], grantResponseDTO: GrantRequestResponseModel | null = null) {
    this.grantRequest = grantRequestDTO;
    this.producer = producer;
    this.crops = crops;
    this.fertilizers = fertilizers;
    this.suppliers = suppliers;
    this.grantResponse = grantResponseDTO;
  }
}
