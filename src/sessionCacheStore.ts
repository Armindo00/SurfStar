import { normalizeTrainingSessions } from './sessionNormalize'
import type { TrainingSession } from './types'

const KEY_PREFIX = 'surfstar-session-cache'

function cacheKey(orgId: string) {
  return `${KEY_PREFIX}:${orgId}`
}

export function loadSessionCache(orgId: string): TrainingSession[] {
  if (!orgId) return []
  try {
    const raw = localStorage.getItem(cacheKey(orgId))
    if (!raw) return []
    const parsed = JSON.parse(raw) as TrainingSession[]
    return normalizeTrainingSessions(Array.isArray(parsed) ? parsed : [])
  } catch {
    return []
  }
}

export function saveSessionCache(orgId: string, sessions: TrainingSession[]) {
  if (!orgId) return
  try {
    localStorage.setItem(cacheKey(orgId), JSON.stringify(sessions))
  } catch {
    // Ignore quota / private mode errors.
  }
}

function classifiedWaveCount(session: TrainingSession): number {
  return (session.waves ?? []).reduce((n, wave) => n + (wave.classified ? 1 : 0), 0)
}

function latestWaveStartedAt(session: TrainingSession): string {
  let latest = ''
  for (const wave of session.waves ?? []) {
    if (wave.startedAt > latest) latest = wave.startedAt
  }
  return latest
}

export function sessionActivityScore(session: TrainingSession): number {
  let score = 0
  for (const wave of session.waves ?? []) {
    score += 10
    // Classification without maneuvers must still beat a stale unclassified copy,
    // otherwise Continuar→manobras can flash back to the wave-type step after a
    // cloud/cache merge.
    if (wave.classified) score += 5
    score += wave.maneuvers?.length ?? 0
    score += wave.comboAttempts?.length ?? 0
    score += wave.customAttempts?.length ?? 0
  }
  score += session.comboEntries?.length ?? 0
  score += (session.heats?.length ?? 0) * 5
  for (const heat of session.heats ?? []) {
    score += heat.waveScores?.length ?? 0
  }
  score += session.seaAnalysis?.logs?.length ?? 0
  return score
}

export function pickPreferredSession(a: TrainingSession, b: TrainingSession): TrainingSession {
  if (!a.endedAt && b.endedAt) {
    return sessionActivityScore(b) >= sessionActivityScore(a) ? b : a
  }
  if (a.endedAt && !b.endedAt) {
    return sessionActivityScore(a) >= sessionActivityScore(b) ? a : b
  }

  const scoreA = sessionActivityScore(a)
  const scoreB = sessionActivityScore(b)
  if (scoreA !== scoreB) return scoreA > scoreB ? a : b

  const classA = classifiedWaveCount(a)
  const classB = classifiedWaveCount(b)
  if (classA !== classB) return classA > classB ? a : b

  const waveA = latestWaveStartedAt(a)
  const waveB = latestWaveStartedAt(b)
  if (waveA !== waveB) return waveA > waveB ? a : b

  if (a.endedAt && b.endedAt) {
    return a.endedAt >= b.endedAt ? a : b
  }

  return a.startedAt >= b.startedAt ? a : b
}

export function mergeTrainingSessions(
  cloudSessions: TrainingSession[],
  localSessions: TrainingSession[],
): TrainingSession[] {
  const byId = new Map<string, TrainingSession>()

  for (const session of cloudSessions) {
    byId.set(session.id, session)
  }

  for (const localSession of localSessions) {
    const existing = byId.get(localSession.id)
    // Prefer local on remaining ties so in-progress classify/log beats stale cloud.
    byId.set(
      localSession.id,
      existing ? pickPreferredSession(localSession, existing) : localSession,
    )
  }

  return [...byId.values()].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
  )
}

/** Keep a richer in-memory live session when cloud reload returns a weaker copy. */
export function preferLiveSession(
  previous: TrainingSession[],
  incoming: TrainingSession[],
  liveSessionId: string | null,
): TrainingSession[] {
  if (!liveSessionId) return incoming
  const livePrev = previous.find((s) => s.id === liveSessionId && !s.endedAt)
  if (!livePrev) return incoming

  let found = false
  const next = incoming.map((session) => {
    if (session.id !== liveSessionId) return session
    found = true
    return pickPreferredSession(livePrev, session)
  })
  if (!found) next.unshift(livePrev)
  return next
}
