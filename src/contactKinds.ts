import type { ContactMessageKind } from './types'
import { getLocale } from './i18n'
import { getMessages } from './i18n/messages'

export const CONTACT_KIND_IDS: ContactMessageKind[] = [
  'feedback',
  'support',
  'bug',
  'billing',
  'other',
]

export function contactKindCopy(kind: ContactMessageKind): { label: string; hint: string } {
  const kinds = getMessages(getLocale()).ui.contact.kinds
  return kinds[kind] ?? { label: kind, hint: '' }
}

export function contactKindLabel(kind: ContactMessageKind): string {
  return contactKindCopy(kind).label
}
