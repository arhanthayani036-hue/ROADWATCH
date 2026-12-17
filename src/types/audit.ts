import type { UserRole } from './auth';

export type AuditActionType =
  | 'ISSUE_CREATED'
  | 'ISSUE_ASSIGNED'
  | 'ISSUE_STATUS_UPDATED'
  | 'MISSING_REPORT_SUBMITTED'
  | 'MISSING_CASE_VERIFIED'
  | 'MISSING_CASE_REJECTED'
  | 'MISSING_CASE_LOCATED'
  | 'SIGHTING_SUBMITTED'
  | 'SIGHTING_VERIFIED'
  | 'SIGHTING_DISMISSED';

export interface AdminAuditEntry {
  id: string;
  action: AuditActionType;
  targetId: string;
  targetLabel: string;
  actorName: string;
  actorRole: UserRole;
  detail: string;
  timestamp: string;
}
