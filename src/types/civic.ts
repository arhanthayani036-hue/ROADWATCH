import type { DepartmentId } from './auth';

export type IssueCategory =
  | 'pothole'
  | 'damaged_road'
  | 'broken_streetlight'
  | 'open_drainage'
  | 'garbage'
  | 'other';

export type IssueSeverity = 'low' | 'medium' | 'high' | 'critical';

export type IssueStatus =
  | 'reported'
  | 'acknowledged'
  | 'assigned'
  | 'in_progress'
  | 'resolved';

export interface AITriageSuggestion {
  suggestedCategory: IssueCategory;
  suggestedSeverity: IssueSeverity;
  confidence: number; // 0 - 1
  summary: string;
  safetyHazard: boolean;
  analyzedAt: string;
  modelLabel: string;
}

export interface IssueTimelineEntry {
  id: string;
  status: IssueStatus;
  note: string;
  actorName: string;
  actorRole: 'citizen' | 'officer' | 'admin' | 'system';
  timestamp: string;
}

export interface CivicIssue {
  id: string;
  trackingCode: string;
  title: string;
  description: string;
  category: IssueCategory;
  severity: IssueSeverity;
  status: IssueStatus;
  latitude: number;
  longitude: number;
  addressLabel: string;
  ward: string;
  photoDataUrl: string;
  reporterId: string;
  reporterName: string;
  assignedDepartment: DepartmentId;
  assignedOfficerName?: string;
  upvotes: number;
  upvotedByUserIds: string[];
  aiTriage?: AITriageSuggestion;
  timeline: IssueTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateIssueInput {
  title: string;
  description: string;
  category: IssueCategory;
  severity: IssueSeverity;
  latitude: number;
  longitude: number;
  addressLabel: string;
  ward: string;
  photoDataUrl: string;
  aiTriage?: AITriageSuggestion;
}
