import {FertilizerType} from '../../fertilizer-type/fertilizer-type.model';

export class CompanyAllocationFertilizerModel {
  constructor(public fertilizerType: FertilizerType | null, grantedQuantity: number | null, sellingUnitPrice: number | null) {}
}
