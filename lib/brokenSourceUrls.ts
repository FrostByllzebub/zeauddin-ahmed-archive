import verified from '../reports/catalog-quality-2026-12/verified-unavailable-source-links-249.json' with {type: 'json'};

/** Exact publisher URLs verified to return an unrelated index. Network errors are excluded. */
export const brokenSourceUrls: ReadonlySet<string> = new Set(verified.entries.map(entry => entry.originalUrl));
if (brokenSourceUrls.size !== verified.entries.length) throw Error('Duplicate unavailable publisher URL');
