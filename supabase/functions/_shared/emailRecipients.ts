/** Comma- or semicolon-separated list → unique lowercased emails. */
export function parseEmailList(raw: string): string[] {
  return [
    ...new Set(
      raw
        .split(/[,;]/)
        .map((entry) => entry.trim().toLowerCase())
        .filter(Boolean),
    ),
  ]
}

/** BCC recipients excluding the primary recipient (avoids duplicate to self).
 *  denomailer rejects comma-joined address strings — pass an array. */
export function bccRecipientsFor(recipient: string, bccList: string[]): string[] {
  const to = recipient.trim().toLowerCase()
  return bccList.filter((email) => email !== to)
}

/** @deprecated Use bccRecipientsFor — kept for call-site compatibility during deploy. */
export function bccHeaderForRecipient(recipient: string, bccList: string[]): string | undefined {
  const filtered = bccRecipientsFor(recipient, bccList)
  if (filtered.length === 0) return undefined
  return filtered.join(', ')
}

export const DEFAULT_COACH_NOTIFY_BCC = 'contact@surfstar.app,armindoapp@outlook.com'

export function coachNotifyBccList(): string[] {
  const raw = Deno.env.get('COACH_NOTIFY_BCC') ?? DEFAULT_COACH_NOTIFY_BCC
  return parseEmailList(raw)
}
