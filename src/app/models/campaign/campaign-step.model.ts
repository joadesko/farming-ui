import {CampaignModel} from './campaign.model';
import {GovernmentAllocationFertilizer} from './government-allocation/government-allocation-fertilizer.model';
import {
  CampaignGovernmentAllocationFertilizerModel
} from './government-allocation/campaign-government-allocation-fertilizer.model';
import {
  CampaignCompanyAllocationFertilizerModel
} from './company-allocation/campaign-company-allocation-fertilizer.model';

export class CampaignStepModel {
  constructor(public campaign: CampaignModel| null = null, public governmentAllocationData: CampaignGovernmentAllocationFertilizerModel | null = null, public companyAllocationData: CampaignCompanyAllocationFertilizerModel| null = null ) { }
}
