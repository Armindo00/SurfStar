import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TrainingSession } from './types'
import {
  loadSessionCache,
  mergeTrainingSessions,
  pickPreferredSession,
  preferLiveSession,
  saveSessionCache,
  sessionActivityScore,
} from './sessionCacheStore'

const storage = new Map<string, string>()

function makeSession(
  id: string,
  overrides: Partial<TrainingSession> = {},
): TrainingSession {
  return {
    id,
    coachId: 'coach-1',
    organizationId: 'org-1',
    mode: 'tecnico',
    spotId: 'guincho',
    spotName: 'Guincho',
    condition: 'Clean',
    startedAt: '2026-08-07T10:00:00.000Z',
    athleteIds: ['athlete-1'],
    waves: [],
    comboEntries: [],
    heats: [],
    seaAnalysis: null,
    endedAt: null,
    coachNotes: null,
    ...overrides,
  }
}

beforeEach(() => {
  storage.clear()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      storage.set(key, value)
    },
    removeItem: (key: string) => {
      storage.delete(key)
    },
    clear: () => {
      storage.clear()
    },
  })
})

describe('sessionActivityScore', () => {
  it('counts logged wave attempts', () => {
    const empty = makeSession('s1')
    const withLogs = makeSession('s1', {
      waves: [
        {
          id: 'w1',
          athleteId: 'athlete-1',
          hasPotential: true,
          outcome: 'surfed',
          classified: true,
          multiManeuver: false,
          startedAt: '2026-08-07T10:01:00.000Z',
          maneuvers: [{ id: 'm1', kind: 'rail', level: 1, side: 'frontside', success: true, at: '2026-08-07T10:01:00.000Z' }],
          comboAttempts: [],
        },
      ],
    })

    expect(sessionActivityScore(withLogs)).toBeGreaterThan(sessionActivityScore(empty))
  })
})

describe('pickPreferredSession', () => {
  it('prefers an active session over a completed one when it has more activity', () => {
    const active = makeSession('s1', {
      waves: [
        {
          id: 'w1',
          athleteId: 'athlete-1',
          hasPotential: true,
          outcome: 'surfed',
          classified: true,
          multiManeuver: false,
          startedAt: '2026-08-07T10:01:00.000Z',
          maneuvers: [],
          comboAttempts: [
            {
              id: 'c1',
              level: 1,
              side: 'frontside',
              success: true,
              at: '2026-08-07T10:01:00.000Z',
            },
          ],
        },
      ],
    })
    const completed = makeSession('s1', { endedAt: '2026-08-07T11:00:00.000Z' })
    expect(pickPreferredSession(active, completed)).toBe(active)
  })

  it('prefers a completed session when activity matches a stale active copy', () => {
    const active = makeSession('s1')
    const completed = makeSession('s1', { endedAt: '2026-08-07T11:00:00.000Z' })
    expect(pickPreferredSession(active, completed)).toBe(completed)
  })

  it('prefers the session with more logged activity', () => {
    const sparse = makeSession('s1')
    const rich = makeSession('s1', {
      waves: [
        {
          id: 'w1',
          athleteId: 'athlete-1',
          hasPotential: true,
          outcome: 'surfed',
          classified: true,
          multiManeuver: false,
          startedAt: '2026-08-07T10:01:00.000Z',
          maneuvers: [{ id: 'm1', kind: 'rail', level: 1, side: 'frontside', success: true, at: '2026-08-07T10:01:00.000Z' }],
          comboAttempts: [],
        },
      ],
    })

    expect(pickPreferredSession(sparse, rich)).toBe(rich)
  })
})

describe('mergeTrainingSessions', () => {
  it('keeps a local-only active session missing from cloud', () => {
    const cloud = [makeSession('old', { endedAt: '2026-08-06T10:00:00.000Z' })]
    const local = [makeSession('active', { startedAt: '2026-08-07T10:00:00.000Z' })]

    const merged = mergeTrainingSessions(cloud, local)
    expect(merged.some((session) => session.id === 'active')).toBe(true)
  })

  it('prefers local classify-without-maneuvers over stale cloud draft wave', () => {
    const draftWave = {
      id: 'w1',
      athleteId: 'athlete-1',
      hasPotential: true,
      outcome: 'surfed' as const,
      classified: false,
      multiManeuver: true,
      startedAt: '2026-08-07T10:01:00.000Z',
      maneuvers: [] as [],
      comboAttempts: [] as [],
      customAttempts: [] as [],
    }
    const cloud = makeSession('s1', { waves: [draftWave] })
    const local = makeSession('s1', {
      waves: [{ ...draftWave, classified: true }],
    })

    expect(sessionActivityScore(local)).toBeGreaterThan(sessionActivityScore(cloud))
    expect(pickPreferredSession(cloud, local).waves[0]?.classified).toBe(true)
    expect(mergeTrainingSessions([cloud], [local])[0]?.waves[0]?.classified).toBe(true)
  })

  it('prefers the richer local copy when ids match', () => {
    const cloud = makeSession('s1')
    const local = makeSession('s1', {
      waves: [
        {
          id: 'w1',
          athleteId: 'athlete-1',
          hasPotential: true,
          outcome: 'surfed',
          classified: true,
          multiManeuver: false,
          startedAt: '2026-08-07T10:01:00.000Z',
          maneuvers: [{ id: 'm1', kind: 'rail', level: 1, side: 'frontside', success: true, at: '2026-08-07T10:01:00.000Z' }],
          comboAttempts: [],
        },
      ],
    })

    const merged = mergeTrainingSessions([cloud], [local])
    expect(merged[0]?.waves).toHaveLength(1)
  })

  it('keeps a freshly completed local session over a stale active cloud copy', () => {
    const cloud = makeSession('s1', {
      waves: [
        {
          id: 'w1',
          athleteId: 'athlete-1',
          hasPotential: true,
          outcome: 'surfed',
          classified: true,
          multiManeuver: false,
          startedAt: '2026-08-07T10:01:00.000Z',
          maneuvers: [],
          comboAttempts: [
            {
              id: 'c1',
              level: 1,
              side: 'frontside',
              success: true,
              at: '2026-08-07T10:01:00.000Z',
            },
          ],
        },
      ],
    })
    const local = makeSession('s1', {
      endedAt: '2026-08-07T11:00:00.000Z',
      waves: cloud.waves,
    })

    const merged = mergeTrainingSessions([cloud], [local])
    expect(merged[0]?.endedAt).toBe('2026-08-07T11:00:00.000Z')
  })
})

describe('preferLiveSession', () => {
  it('keeps in-memory classified wave when cloud reload is stale', () => {
    const draftWave = {
      id: 'w1',
      athleteId: 'athlete-1',
      hasPotential: true,
      outcome: 'surfed' as const,
      classified: false,
      multiManeuver: true,
      startedAt: '2026-08-07T10:01:00.000Z',
      maneuvers: [] as [],
      comboAttempts: [] as [],
      customAttempts: [] as [],
    }
    const live = makeSession('s1', { waves: [{ ...draftWave, classified: true }] })
    const incoming = makeSession('s1', { waves: [draftWave] })
    const next = preferLiveSession([live], [incoming], 's1')
    expect(next[0]?.waves[0]?.classified).toBe(true)
  })
})

describe('session cache persistence', () => {
  it('round-trips sessions per organization', () => {
    const sessions = [makeSession('s1')]
    saveSessionCache('org-1', sessions)
    const loaded = loadSessionCache('org-1')
    expect(loaded).toHaveLength(1)
    expect(loaded[0]?.id).toBe('s1')
    expect(loaded[0]?.mode).toBe('tecnico')
    expect(loaded[0]?.waves).toEqual([])
    expect(loadSessionCache('org-2')).toEqual([])
  })
})
