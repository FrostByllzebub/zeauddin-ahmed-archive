export function auditHasFailures(summary: {
  technicalFailures: number;
  sitemapMissing: readonly string[];
  redirectFailures?: number;
}): boolean {
  return summary.technicalFailures > 0 || summary.sitemapMissing.length > 0 || (summary.redirectFailures ?? 0) > 0;
}

export async function inspectPermanentRedirect(
  source: string,
  target: string,
  request: typeof fetch = fetch,
) {
  try {
    const response = await request(source, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
    const location = response.headers.get('location');
    const destination = location ? new URL(location, source).href : null;
    // One hop to the exact canonical destination: temporary redirects, loops,
    // dropped filters and unrelated destinations must fail the audit.
    const passed = (response.status === 301 || response.status === 308) && destination === target;
    await response.body?.cancel();
    return { source, target, status: response.status, location, destination, passed };
  } catch (error) {
    return { source, target, error: String(error), passed: false };
  }
}
