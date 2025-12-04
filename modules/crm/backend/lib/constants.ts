export const ACTIVITY_TYPES = {
  NOTE: 'NOTE',
  TASK: 'TASK',
  CALL: 'CALL',
  MEETING: 'MEETING',
} as const;

export const TASK_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
} as const;

export const DEFAULT_PIPELINE_STAGES = [
  { name: 'Lead', order: 1, isWon: false, isLost: false },
  { name: 'Qualified', order: 2, isWon: false, isLost: false },
  { name: 'Proposal', order: 3, isWon: false, isLost: false },
  { name: 'Negotiation', order: 4, isWon: false, isLost: false },
  { name: 'Closed Won', order: 5, isWon: true, isLost: false },
  { name: 'Closed Lost', order: 6, isWon: false, isLost: true },
] as const;

export const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Manufacturing',
  'Retail',
  'Education',
  'Real Estate',
  'Consulting',
  'Marketing',
  'Legal',
  'Other',
] as const;
