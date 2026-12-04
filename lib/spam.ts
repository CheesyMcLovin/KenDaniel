const URL_PATTERN = /https?:\/\/\S+/gi;

/**
 * Cheap heuristics on top of the honeypot field. Not meant to catch
 * sophisticated spam — just the high-volume automated submissions that hit
 * every public contact form. Flagged messages are dropped while the sender sees
 * success, so only use signals a real person would practically never trigger.
 */
export function looksLikeSpam(fields: { message: string }): boolean {
  const urlMatches = fields.message.match(URL_PATTERN) ?? [];
  if (urlMatches.length > 3) return true;

  return false;
}
