/** Only same-site paths are safe post-login destinations.
 *  "//evil.com" and "/\evil.com" start with "/" but leave the site. */
export function safeCallbackUrl(value: string | null | undefined): string {
  return value && /^\/(?![/\\])/.test(value) ? value : "/dashboard";
}
