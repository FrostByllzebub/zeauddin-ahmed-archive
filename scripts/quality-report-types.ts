// Structural contracts for historical editorial report readers. These types do
// not certify provenance; existing runtime ledger assertions remain authoritative.
export type EvidenceIssue = { id: string; status?: string; [key: string]: unknown };
export type QualityRow = {
  number: number; slug: string; identity: string; datesAndProvenance: string;
  sourceAvailability: string; seo: string; proofreading: string;
  paragraphCount: number; changes: unknown[]; unresolved: unknown[];
  reviewedParagraphs: {field: string; sha256: string}[];
  provenanceIssues?: EvidenceIssue[]; addedAfterBaseline?: boolean;
  consolidatedInto?: string; intakeEvidence?: {checkpoint: string};
  publisherAnchorCandidateEvidence?: {candidateUrl: string};
  rejectedSourceLeadEvidence?: unknown;
  proofreadingEvidence?: { reviewedAt: string; titleAndCaptionReviewed: boolean;
    titleSha256?: string; captionSha256?: string; notes?: string[];
    headings?: {section: number; sha256: string}[] };
};
export type QualityLedger = {baseline: string; records: QualityRow[];
  intakeCandidates?: {id: string; status: string; checkpoint: string; canonicalSlug?: string; resolutionNotes?: string}[]};
export type Baseline = {counts: {articles: number}; records: {slug: string}[]};
export type WordingPacket = {records: {slug: string; titleSha256: string; issues: {
  id: string; recordedIssue: unknown; contexts: {field: string; text: string; sha256: string}[]
}[]}[]};
export type ProvenancePacket = {records: {id: string; slug: string; recordedIssue: unknown; currentMetadata: Record<string, unknown>}[]};
export type PreservationReport = {records: {slug: string; status: string}[]; pendingCapture: number; preserved: number};
export type PriorSpellingReport = {records: {slug: string; number: number; status: string;
  reviewedSha256?: string; uncertain?: unknown[]; preservedAmbiguities?: unknown[]; reviewNotes?: string[]}[]};
