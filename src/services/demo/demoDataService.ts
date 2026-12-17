import type { DataService } from '../contracts';
import type { DepartmentId, DemoUser, LoginInput, RegisterInput, UserRole } from '../../types/auth';
import type { CivicIssue, CreateIssueInput, IssueStatus } from '../../types/civic';
import type {
  CreateMissingCaseInput,
  CreateSightingInput,
  MissingPersonCase,
  MissingVerificationStatus,
  SightingReport,
  SightingReviewStatus,
} from '../../types/missing';
import type { AdminAuditEntry } from '../../types/audit';
import {
  CATEGORY_DEFAULT_DEPARTMENT,
  DEPARTMENT_LABELS,
  STATUS_META,
} from '../../utils/constants';
import { formatDateTime, generateId } from '../../utils/formatters';
import {
  createSeedAuditLog,
  createSeedIssues,
  createSeedMissingCases,
  createSeedSightings,
  DEMO_PRESET_USERS,
} from './seedData';

const STORAGE_KEY = 'roadwatch_demo_store_v1';

interface RegisteredAccount {
  user: DemoUser;
  password: string;
}

interface DemoStoreState {
  currentUser: DemoUser | null;
  registeredAccounts: RegisteredAccount[];
  issues: CivicIssue[];
  missingCases: MissingPersonCase[];
  sightings: SightingReport[];
  auditLog: AdminAuditEntry[];
}

function createInitialState(): DemoStoreState {
  return {
    currentUser: DEMO_PRESET_USERS[0], // Start signed in as Demo Citizen for instant exploration
    registeredAccounts: [],
    issues: createSeedIssues(),
    missingCases: createSeedMissingCases(),
    sightings: createSeedSightings(),
    auditLog: createSeedAuditLog(),
  };
}

function loadState(): DemoStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as DemoStoreState;
    if (!Array.isArray(parsed.issues) || !Array.isArray(parsed.missingCases)) {
      throw new Error('Invalid store shape');
    }
    return parsed;
  } catch {
    const initial = createInitialState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
}

function saveState(state: DemoStoreState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export class DemoDataService implements DataService {
  getCurrentUser(): DemoUser | null {
    return loadState().currentUser;
  }

  listDemoPresets(): DemoUser[] {
    return DEMO_PRESET_USERS;
  }

  async login(input: LoginInput): Promise<DemoUser> {
    const state = loadState();
    const emailLower = input.email.trim().toLowerCase();

    const preset = DEMO_PRESET_USERS.find((u) => u.email.toLowerCase() === emailLower);
    if (preset) {
      state.currentUser = preset;
      saveState(state);
      return preset;
    }

    const found = state.registeredAccounts.find(
      (acc) => acc.user.email.toLowerCase() === emailLower && acc.password === input.password
    );
    if (!found) {
      throw new Error(
        'Invalid email or password. Try a Demo Quick Sign-In button or register a new demo account.'
      );
    }
    state.currentUser = found.user;
    saveState(state);
    return found.user;
  }

  async loginAsPreset(role: UserRole): Promise<DemoUser> {
    const state = loadState();
    const preset = DEMO_PRESET_USERS.find((u) => u.role === role) ?? DEMO_PRESET_USERS[0];
    state.currentUser = preset;
    saveState(state);
    return preset;
  }

  async register(input: RegisterInput): Promise<DemoUser> {
    const state = loadState();
    const emailLower = input.email.trim().toLowerCase();
    const exists =
      DEMO_PRESET_USERS.some((u) => u.email.toLowerCase() === emailLower) ||
      state.registeredAccounts.some((acc) => acc.user.email.toLowerCase() === emailLower);

    if (exists) {
      throw new Error('An account with this email already exists in Demo Mode.');
    }

    const newUser: DemoUser = {
      id: generateId('USR'),
      name: input.name.trim(),
      email: emailLower,
      role: 'citizen',
      ward: input.ward,
      phone: input.phone?.trim(),
      createdAt: new Date().toISOString(),
    };

    state.registeredAccounts.push({ user: newUser, password: input.password });
    state.currentUser = newUser;
    saveState(state);
    return newUser;
  }

  logout(): void {
    const state = loadState();
    state.currentUser = null;
    saveState(state);
  }

  async listIssues(): Promise<CivicIssue[]> {
    const state = loadState();
    return [...state.issues].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getIssueById(id: string): Promise<CivicIssue | null> {
    const state = loadState();
    return state.issues.find((i) => i.id === id || i.trackingCode === id) ?? null;
  }

  async createIssue(input: CreateIssueInput): Promise<CivicIssue> {
    const state = loadState();
    const actor = state.currentUser;
    const now = new Date().toISOString();
    const num = 1047 + state.issues.length;
    const trackingCode = `RW-2026-${num}`;
    const department = CATEGORY_DEFAULT_DEPARTMENT[input.category];

    const issue: CivicIssue = {
      id: generateId('ISS'),
      trackingCode,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      severity: input.severity,
      status: 'reported',
      latitude: input.latitude,
      longitude: input.longitude,
      addressLabel: input.addressLabel.trim(),
      ward: input.ward,
      photoDataUrl: input.photoDataUrl,
      reporterId: actor?.id ?? 'usr-guest',
      reporterName: actor?.name ?? 'Guest Citizen (Demo)',
      assignedDepartment: department,
      upvotes: 1,
      upvotedByUserIds: actor ? [actor.id] : [],
      aiTriage: input.aiTriage,
      timeline: [
        {
          id: generateId('TL'),
          status: 'reported',
          note: `Submitted via ROADWATCH PWA (${DEPARTMENT_LABELS[department]} auto-tagged).`,
          actorName: actor?.name ?? 'Guest Citizen (Demo)',
          actorRole: 'citizen',
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    state.issues.unshift(issue);
    state.auditLog.unshift({
      id: generateId('AUD'),
      action: 'ISSUE_CREATED',
      targetId: issue.id,
      targetLabel: issue.trackingCode,
      actorName: issue.reporterName,
      actorRole: actor?.role ?? 'citizen',
      detail: `Reported ${issue.category} (${issue.severity}) at ${issue.addressLabel}.`,
      timestamp: now,
    });
    saveState(state);
    return issue;
  }

  async toggleUpvoteIssue(issueId: string): Promise<CivicIssue> {
    const state = loadState();
    const userId = state.currentUser?.id ?? 'usr-guest';
    const issue = state.issues.find((i) => i.id === issueId);
    if (!issue) throw new Error('Issue not found.');

    const already = issue.upvotedByUserIds.includes(userId);
    if (already) {
      issue.upvotedByUserIds = issue.upvotedByUserIds.filter((id) => id !== userId);
      issue.upvotes = Math.max(0, issue.upvotes - 1);
    } else {
      issue.upvotedByUserIds.push(userId);
      issue.upvotes += 1;
    }
    issue.updatedAt = new Date().toISOString();
    saveState(state);
    return { ...issue };
  }

  async assignIssueDepartment(
    issueId: string,
    department: DepartmentId,
    officerName?: string
  ): Promise<CivicIssue> {
    const state = loadState();
    const actor = state.currentUser;
    const issue = state.issues.find((i) => i.id === issueId);
    if (!issue) throw new Error('Issue not found.');

    const now = new Date().toISOString();
    issue.assignedDepartment = department;
    issue.assignedOfficerName = officerName ?? issue.assignedOfficerName;
    if (issue.status === 'reported' || issue.status === 'acknowledged') {
      issue.status = 'assigned';
    }
    issue.updatedAt = now;
    issue.timeline.push({
      id: generateId('TL'),
      status: issue.status,
      note: `Assigned to ${DEPARTMENT_LABELS[department]}${officerName ? ` (${officerName})` : ''}.`,
      actorName: actor?.name ?? 'Admin',
      actorRole: actor?.role ?? 'admin',
      timestamp: now,
    });

    state.auditLog.unshift({
      id: generateId('AUD'),
      action: 'ISSUE_ASSIGNED',
      targetId: issue.id,
      targetLabel: issue.trackingCode,
      actorName: actor?.name ?? 'Admin',
      actorRole: actor?.role ?? 'admin',
      detail: `Assigned to ${DEPARTMENT_LABELS[department]}.`,
      timestamp: now,
    });

    saveState(state);
    return { ...issue };
  }

  async updateIssueStatus(issueId: string, status: IssueStatus, note: string): Promise<CivicIssue> {
    const state = loadState();
    const actor = state.currentUser;
    const issue = state.issues.find((i) => i.id === issueId);
    if (!issue) throw new Error('Issue not found.');

    const now = new Date().toISOString();
    issue.status = status;
    issue.updatedAt = now;
    issue.timeline.push({
      id: generateId('TL'),
      status,
      note: note.trim() || `Status changed to ${STATUS_META[status].label}.`,
      actorName: actor?.name ?? 'Department Officer',
      actorRole: actor?.role === 'admin' ? 'admin' : 'officer',
      timestamp: now,
    });

    state.auditLog.unshift({
      id: generateId('AUD'),
      action: 'ISSUE_STATUS_UPDATED',
      targetId: issue.id,
      targetLabel: issue.trackingCode,
      actorName: actor?.name ?? 'Department Officer',
      actorRole: actor?.role ?? 'officer',
      detail: `Updated status to ${STATUS_META[status].label}: ${note.trim() || 'No note'}`,
      timestamp: now,
    });

    saveState(state);
    return { ...issue };
  }

  async listPublicMissingCases(): Promise<MissingPersonCase[]> {
    const state = loadState();
    // Strict security gate: NEVER expose pending_verification or rejected records publicly
    return state.missingCases
      .filter((c) => c.verificationStatus === 'verified' || c.verificationStatus === 'located')
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async listAllMissingCases(): Promise<MissingPersonCase[]> {
    const state = loadState();
    return [...state.missingCases].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getMissingCaseById(id: string): Promise<MissingPersonCase | null> {
    const state = loadState();
    return state.missingCases.find((c) => c.id === id || c.caseCode === id) ?? null;
  }

  async submitMissingCase(input: CreateMissingCaseInput): Promise<MissingPersonCase> {
    const state = loadState();
    const actor = state.currentUser;
    const now = new Date().toISOString();
    const caseCode = `MP-DEMO-${String(state.missingCases.length + 1).padStart(3, '0')}`;

    const newCase: MissingPersonCase = {
      id: generateId('MP'),
      caseCode,
      fullName: input.fullName.trim(),
      ageGroup: input.ageGroup,
      approximateAge: input.approximateAge,
      genderLabel: input.genderLabel,
      lastSeenArea: input.lastSeenArea.trim(),
      ward: input.ward,
      lastSeenLatitude: input.lastSeenLatitude,
      lastSeenLongitude: input.lastSeenLongitude,
      lastSeenAt: input.lastSeenAt,
      physicalDescription: input.physicalDescription.trim(),
      clothingDescription: input.clothingDescription.trim(),
      avatarDataUrl: input.avatarDataUrl,
      guardianContactPrivate: input.guardianContactPrivate.trim(),
      reporterId: actor?.id ?? 'usr-guest',
      reporterNamePrivate: actor?.name ?? 'Guest Reporter (Demo)',
      verificationStatus: 'pending_verification',
      isFictionalDemo: true,
      createdAt: now,
      updatedAt: now,
    };

    state.missingCases.unshift(newCase);
    state.auditLog.unshift({
      id: generateId('AUD'),
      action: 'MISSING_REPORT_SUBMITTED',
      targetId: newCase.id,
      targetLabel: newCase.caseCode,
      actorName: actor?.name ?? 'Guest Reporter',
      actorRole: actor?.role ?? 'citizen',
      detail: `Submitted missing-person report (${newCase.fullName}) into admin verification queue.`,
      timestamp: now,
    });
    saveState(state);
    return newCase;
  }

  async reviewMissingCase(
    caseId: string,
    decision: Exclude<MissingVerificationStatus, 'pending_verification'>,
    note: string
  ): Promise<MissingPersonCase> {
    const state = loadState();
    const actor = state.currentUser;
    const target = state.missingCases.find((c) => c.id === caseId);
    if (!target) throw new Error('Missing-person case not found.');

    const now = new Date().toISOString();
    target.verificationStatus = decision;
    target.verifierNote = note.trim() || `Marked ${decision} at ${formatDateTime(now)}.`;
    target.verifiedBy = actor?.name ?? 'Demo Admin';
    target.verifiedAt = now;
    target.updatedAt = now;

    const actionMap = {
      verified: 'MISSING_CASE_VERIFIED',
      rejected: 'MISSING_CASE_REJECTED',
      located: 'MISSING_CASE_LOCATED',
    } as const;

    state.auditLog.unshift({
      id: generateId('AUD'),
      action: actionMap[decision],
      targetId: target.id,
      targetLabel: `${target.caseCode} (${target.fullName})`,
      actorName: actor?.name ?? 'Demo Admin',
      actorRole: actor?.role ?? 'admin',
      detail: target.verifierNote,
      timestamp: now,
    });
    saveState(state);
    return { ...target };
  }

  async submitSighting(input: CreateSightingInput): Promise<SightingReport> {
    const state = loadState();
    const actor = state.currentUser;
    const targetCase = state.missingCases.find((c) => c.id === input.caseId);
    if (!targetCase) throw new Error('Referenced missing-person case not found.');

    const now = new Date().toISOString();
    const sighting: SightingReport = {
      id: generateId('SIG'),
      caseId: targetCase.id,
      caseCode: targetCase.caseCode,
      caseName: targetCase.fullName,
      observedAt: input.observedAt,
      locationLabel: input.locationLabel.trim(),
      latitude: input.latitude,
      longitude: input.longitude,
      description: input.description.trim(),
      photoDataUrl: input.photoDataUrl,
      reporterContactPrivate: input.reporterContactPrivate.trim(),
      reporterId: actor?.id ?? 'usr-guest',
      status: 'pending_review',
      createdAt: now,
    };

    state.sightings.unshift(sighting);
    state.auditLog.unshift({
      id: generateId('AUD'),
      action: 'SIGHTING_SUBMITTED',
      targetId: sighting.id,
      targetLabel: targetCase.caseCode,
      actorName: actor?.name ?? 'Citizen Witness',
      actorRole: actor?.role ?? 'citizen',
      detail: 'Submitted confidential sighting lead for admin review (hidden from public).',
      timestamp: now,
    });
    saveState(state);
    return sighting;
  }

  async listAllSightings(): Promise<SightingReport[]> {
    const state = loadState();
    return [...state.sightings].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async reviewSighting(
    sightingId: string,
    decision: Exclude<SightingReviewStatus, 'pending_review'>,
    note: string
  ): Promise<SightingReport> {
    const state = loadState();
    const actor = state.currentUser;
    const sighting = state.sightings.find((s) => s.id === sightingId);
    if (!sighting) throw new Error('Sighting report not found.');

    const now = new Date().toISOString();
    sighting.status = decision;
    sighting.reviewNote = note.trim() || `Marked ${decision}.`;
    sighting.reviewedBy = actor?.name ?? 'Demo Admin';
    sighting.reviewedAt = now;

    state.auditLog.unshift({
      id: generateId('AUD'),
      action: decision === 'verified_lead' ? 'SIGHTING_VERIFIED' : 'SIGHTING_DISMISSED',
      targetId: sighting.id,
      targetLabel: sighting.caseCode,
      actorName: actor?.name ?? 'Demo Admin',
      actorRole: actor?.role ?? 'admin',
      detail: sighting.reviewNote,
      timestamp: now,
    });
    saveState(state);
    return { ...sighting };
  }

  async listAuditLog(): Promise<AdminAuditEntry[]> {
    const state = loadState();
    return [...state.auditLog];
  }

  async resetDemoData(): Promise<void> {
    const initial = createInitialState();
    saveState(initial);
  }
}
