import {FertilizerType} from '../../fertilizer-type/fertilizer-type.model';

export class GovernmentAllocationFertilizer {
  constructor(public fertilizerType: FertilizerType, public supplierPrice: number | null, public subsidizedPrice: number | null, public subsidyRate: number | null, public sellingUnitPrice: number | null) {}
}
