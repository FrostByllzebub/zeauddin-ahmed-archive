// Public synthetic-fixture identity, not a contributor identifier or credential.
export const QA_ORIGINAL_SHA = '2142f54f2bd88700b1fdf7eb233fb97568eaba7a4e1d5faa03a8993eaa320b5a';
export const QA_EVIDENCE_KEY = `private-evidence/qa-png-recovery/${QA_ORIGINAL_SHA}/original.bin`;
export function preservedQAEvidence(object, sha256) {
  return object.key === QA_EVIDENCE_KEY && object.size === 67 && sha256 === QA_ORIGINAL_SHA &&
    object.httpMetadata?.contentType === 'application/octet-stream' &&
    object.customMetadata?.kind === 'preserved-damaged-qa-png' &&
    object.customMetadata?.sha256 === QA_ORIGINAL_SHA &&
    object.customMetadata?.incident === 'private-photo-recovery';
}
