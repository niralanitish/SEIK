export type RiskProfile = 'Conservative' | 'Moderate' | 'Growth' | 'Aggressive Growth';
export type ClientStatus = 'Active' | 'Onboarding' | 'Review Needed' | 'Inactive';
export type Priority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Pending' | 'Completed' | 'Overdue' | 'In Progress';

export interface Client {
  id: string;
  name: string;
  household: string;
  aum: number;
  riskProfile: RiskProfile;
  primaryAdvisor: string;
  lastActivity: string;
  status: ClientStatus;
  email: string;
  phone: string;
  joinedDate: string;
  location: string;
}

export interface HouseholdMember {
  name: string;
  relationship: string;
  age: number;
  taxId: string;
}

export interface ClientAccount {
  id: string;
  accountName: string;
  accountType: string; // Custodial, IRA, 401(k), Trust, Joint, Taxable
  custodian: string;
  balance: number;
  accountNumber: string;
}

export interface Holding {
  symbol: string;
  name: string;
  assetClass: 'Equities' | 'Fixed Income' | 'Alternatives' | 'Cash' | 'Real Estate';
  allocationPct: number;
  value: number;
  unrealizedGainLoss: number;
  gainPct: number;
}

export interface PortfolioSummary {
  totalPortfolio: number;
  portfolioYtdPct: number;
  managedAssets: number;
  managedYtdPct: number;
  cashLiquidity: number;
  outstandingActionsCount: number;
  highPriorityActionsCount: number;
}

export interface Goal {
  id: string;
  title: string;
  category: 'Retirement' | 'Education' | 'Home Purchase' | 'Legacy' | 'Custom';
  targetAmount: number;
  currentAmount: number;
  expectedCompletion: string;
  status: 'On Track' | 'At Risk' | 'Ahead of Plan' | 'Needs Review';
  clientId?: string;
  clientName?: string;
}

export interface ActionItem {
  id: string;
  priority: Priority;
  title: string;
  description: string;
  date: string;
  actionText: string;
  category: 'Rebalancing' | 'Tax' | 'RMD' | 'Beneficiary' | 'Document' | 'Compliance';
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: 'Completed' | 'Pending' | 'Flagged';
  clientName?: string;
}

export interface TaxOpportunity {
  id: string;
  title: string;
  category: 'Tax-Loss Harvesting' | 'Wash-Sale' | 'Roth Conversion' | 'RMD Planning' | 'Capital Gains Budget';
  estimatedImpact: number;
  deadline: string;
  status: 'Identified' | 'Action Recommended' | 'In Progress' | 'Completed';
  clientName: string;
  description: string;
}

export interface EstateItem {
  id: string;
  category: 'Trusts' | 'POAs' | 'Beneficiaries' | 'Estate Documents' | 'Gifting' | 'Legacy';
  title: string;
  clientName: string;
  lastUpdated: string;
  status: 'Up to Date' | 'Action Required' | 'Drafting';
  details: string;
}

export interface PhilanthropyItem {
  id: string;
  category: 'DAF' | 'Charitable Trusts' | 'Giving Plans';
  title: string;
  clientName: string;
  grantBalance: number;
  taxDeductionEst: number;
  status: 'Active' | 'Pending Approval';
}

export interface RetirementPlan {
  id: string;
  planName: string;
  sponsorName: string;
  totalAssets: number;
  participantsCount: number;
  participationRatePct: number;
  avgContributionRatePct: number;
  status: 'Compliant' | 'Audit Due' | 'Action Needed';
  lastReviewDate: string;
}

export interface Participant {
  id: string;
  name: string;
  planName: string;
  accountBalance: number;
  contributionRatePct: number;
  employerMatchPct: number;
  retirementReadinessScore: number; // 0 - 100
  yearsToRetirement: number;
}

export interface RebalancingProposal {
  currentAllocation: Record<string, number>;
  targetAllocation: Record<string, number>;
  recommendedTrades: Array<{
    action: 'BUY' | 'SELL';
    symbol: string;
    assetClass: string;
    amount: number;
    estimatedTaxImpact: number;
  }>;
  estimatedTaxImpact: number;
  estimatedRiskChangePct: number;
}

export interface TaskItem {
  id: string;
  title: string;
  clientName: string;
  owner: string;
  priority: Priority;
  dueDate: string;
  status: TaskStatus;
}

export interface DocumentItem {
  id: string;
  documentName: string;
  category: 'Statements' | 'Tax Documents' | 'Estate Documents' | 'Plan Documents' | 'Agreements';
  clientName: string;
  date: string;
  fileSize: string;
  status: 'Verified' | 'Pending Review' | 'Archived';
}

export interface MessageItem {
  id: string;
  senderName: string;
  senderRole: 'Advisor' | 'Client' | 'Compliance';
  avatar: string;
  content: string;
  timestamp: string;
  isUnread?: boolean;
}

export interface Conversation {
  id: string;
  clientName: string;
  clientAvatar: string;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
  messages: MessageItem[];
}

export interface ReportItem {
  id: string;
  reportName: string;
  category: 'Portfolio Performance' | 'Household Summary' | 'Tax Report' | 'Retirement Plan Report' | 'Beneficiary Report' | 'Advisor Activity';
  clientOrHousehold: string;
  generatedDate: string;
  format: 'PDF' | 'XLSX';
  fileSize: string;
}

export interface IntegrationItem {
  id: string;
  providerName: string;
  category: string;
  logoText: string;
  description: string;
  isConnected: boolean;
  lastSync?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  type: 'alert' | 'message' | 'document' | 'compliance';
}
