export type MissingVerificationStatus =
  | 'pending_verification'
  | 'verified'
  | 'rejected'
  | 'located';

export type SightingReviewStatus = 'pending_review' | 'verified_lead' | 'dismissed';

export interface MissingPersonCase {
  id: string;
  caseCode: string;
  /** Clearly marked synthetic/fictional name in Phase 1 Demo Mode */
  fullName: string;
  ageGroup: string;
  approximateAge: number;
  genderLabel: string;
  lastSeenArea: string;
  ward: string;
  lastSeenLatitude: number;
  lastSeenLongitude: number;
  lastSeenAt: string;
  physicalDescription: string;
  clothingDescription: string;
  /** SVG illustration or user-uploaded sanitized preview in Demo Mode */
  avatarDataUrl: string;
  /** Kept private to Admin Verifiers — never rendered on public pages */
  guardianContactPrivate: string;
  reporterId: string;
  reporterNamePrivate: string;
  verificationStatus: MissingVerificationStatus;
  verifierNote?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  isFictionalDemo: true;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMissingCaseInput {
  fullName: string;
  ageGroup: string;
  approximateAge: number;
  genderLabel: string;
  lastSeenArea: string;
  ward: string;
  lastSeenLatitude: number;
  lastSeenLongitude: number;
  lastSeenAt: string;
  physicalDescription: string;
  clothingDescription: string;
  avatarDataUrl: string;
  guardianContactPrivate: string;
}

export interface SightingReport {
  id: string;
  caseId: string;
  caseCode: string;
  caseName: string;
  observedAt: string;
  locationLabel: string;
  /** Kept private to Admin Verifiers — never rendered publicly */
  latitude: number;
  longitude: number;
  description: string;
  photoDataUrl?: string;
  reporterContactPrivate: string;
  reporterId: string;
  status: SightingReviewStatus;
  reviewNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface CreateSightingInput {
  caseId: string;
  observedAt: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  description: string;
  photoDataUrl?: string;
  reporterContactPrivate: string;
}
