import {ClaimedFieldModel} from './claimed-field.model';
import {ClaimedFertilizerModel} from './claimed-fertilizer.model';
import {GrantedFertilizerModel} from './granted-fertilizer.model';
import {PaymentMethodModel} from './payment-method.model';
import {PickupModel} from './pickup.model';

export class ApprovalDataModel {
  constructor(public fertilizers: GrantedFertilizerModel[] | [], public acceptedArea: number | null, public paymentAmount: number | null, public paymentMethods: PaymentMethodModel[], public pickup: PickupModel) {}
}
