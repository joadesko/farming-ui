import {CompanyAllocationFertilizerModel} from './company-allocation-fertilizer.model';

export class CampaignCompanyAllocationFertilizerModel {
  constructor(public campaignId: number| null = null, public companyId: number| null = null, public allocationData: CompanyAllocationFertilizerModel[]|null = null) {}

  }
