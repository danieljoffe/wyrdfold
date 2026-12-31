/**
 * Whether the hosted WyrdFold service (wyrdfold.com, `saas` mode) has been
 * wound down.
 *
 * The hosted backend — Railway API and Supabase — was shut down on
 * 2026-12-31, while the marketing homepage stays up on Vercel. With the
 * backend gone, the homepage's waitlist form (POSTs through the API) and its
 * sign-in links (Supabase auth) can only fail, so a retired hosted homepage
 * swaps both for a "wound down" notice and skips the signup-mode probe.
 *
 * Defaults to RETIRED: the hosted backend no longer exists, so that is the
 * only truthful default for a `saas` build. Set `WYRDFOLD_HOSTED_RETIRED=false`
 * to bring the funnel back if the service is ever revived. Self-hosted
 * instances are unaffected — callers gate this on `deploymentMode() === 'saas'`.
 */
export function hostedServiceRetired(): boolean {
  return process.env['WYRDFOLD_HOSTED_RETIRED'] !== 'false';
}

export const SOURCE_REPO_URL = 'https://github.com/danieljoffe/wyrdfold';
