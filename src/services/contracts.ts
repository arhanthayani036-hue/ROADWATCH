import type { DepartmentId, DemoUser, LoginInput, RegisterInput, UserRole } from '../types/auth';
import type {
  AITriageSuggestion,
  CivicIssue,
  CreateIssueInput,
  IssueCategory,
  IssueStatus,
} from '../types/civic';
import type {
  CreateMissingCaseInput,
  CreateSightingInput,
  MissingPersonCase,
  MissingVerificationStatus,
  SightingReport,
  SightingReviewStatus,
} from '../types/missing';
import type { AdminAuditEntry } from '../types/audit';

export interface DataService {
  // Auth (Demo session)
  getCurrentUser(): DemoUser | null;
  listDemoPresets(): DemoUser[];
  login(input: LoginInput): Promise<DemoUser>;
  loginAsPreset(role: UserRole): Promise<DemoUser>;
  register(input: RegisterInput): Promise<DemoUser>;
  logout(): void;

  // Civic Issues
  listIssues(): Promise<CivicIssue[]>;
  getIssueById(id: string): Promise<CivicIssue | null>;
  createIssue(input: CreateIssueInput): Promise<CivicIssue>;
  toggleUpvoteIssue(issueId: string): Promise<CivicIssue>;
  assignIssueDepartment(
    issueId: string,
    department: DepartmentId,
    officerName?: string
  ): Promise<CivicIssue>;
  updateIssueStatus(issueId: string, status: IssueStatus, note: string): Promise<CivicIssue>;

  // Missing Person & Sighting Module
  listPublicMissingCases(): Promise<MissingPersonCase[]>;
  listAllMissingCases(): Promise<MissingPersonCase[]>;
  getMissingCaseById(id: string): Promise<MissingPersonCase | null>;
  submitMissingCase(input: CreateMissingCaseInput): Promise<MissingPersonCase>;
  reviewMissingCase(
    caseId: string,
    decision: Exclude<MissingVerificationStatus, 'pending_verification'>,
    note: string
  ): Promise<MissingPersonCase>;

  submitSighting(input: CreateSightingInput): Promise<SightingReport>;
  listAllSightings(): Promise<SightingReport[]>;
  reviewSighting(
    sightingId: string,
    decision: Exclude<SightingReviewStatus, 'pending_review'>,
    note: string
  ): Promise<SightingReport>;

  // Audit & Demo Controls
  listAuditLog(): Promise<AdminAuditEntry[]>;
  resetDemoData(): Promise<void>;
}

export interface AIAnalyzerService {
  analyzeCivicPhoto(params: {
    fileName?: string;
    hintCategory?: IssueCategory;
    description?: string;
  }): Promise<AITriageSuggestion>;
}
