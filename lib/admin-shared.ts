/** Client-safe admin constants. No 'server-only' — importable from both server and client. */
export const ADMIN_EMAILS = ['bright-and-early@outlook.com'] as const;

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase() as (typeof ADMIN_EMAILS)[number]);
}
