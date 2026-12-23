import history from '../reports/publication-history.json' with { type: 'json' };

type Republication = {
  title: string;
  publication: string;
  publishedAt: string;
  publishedDateLabel: string;
  originalUrl: string;
  relationship?: "revised_english";
  evidenceStatus?: "publisher_verified" | "author_announcement";
  evidenceUrl?: string;
  note?: string;
};

export function getRepublications(slug: string): Republication[] {
  return (history as Record<string, { republications: Republication[] }>)[slug]?.republications ?? [];
}

export function getPrimaryPrintEdition(slug: string) {
  const entry = (history as Record<string, {primaryPublication?: string; primaryPrintedPublishedAt?: string; primaryPrintedPublishedDateLabel?: string}>)[slug];
  return entry?.primaryPrintedPublishedAt && entry.primaryPrintedPublishedDateLabel
    ? {publication: entry.primaryPublication, publishedAt: entry.primaryPrintedPublishedAt, publishedDateLabel: entry.primaryPrintedPublishedDateLabel}
    : undefined;
}
