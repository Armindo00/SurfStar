import { useMemo, useState } from 'react'
import { useI18n } from '../../i18n'
import { useApp } from '../../AppContext'
import { EvolutionLineChart } from '../../components/EvolutionLineChart'
import { AthleteCustomSessionsList } from '../../components/AthleteCustomSessionsList'
import { AthleteCustomSessionStatsDetail } from '../../components/AthleteCustomSessionStatsDetail'
import { ScreenHeader } from '../../components/ScreenHeader'
import { SideCompareChart } from '../../components/SideCompareChart'
import type { AthleteHeatDetail } from '../../athleteStats'
import { feedbackHasPsychologySurvey } from '../../athletePsychologyStats'
import {
  averagePsychologyScore,
  PSYCHOLOGY_SURVEY_QUESTIONS,
  psychologyQuestionLabelKey,
} from '../../psychologySurvey'
import { coachIdsWithPsychologyCheckins } from '../../psychologyCheckins'
import { formatHeatTotal } from '../../heatUtils'
import {
  formatSessionDate,
  formatSessionDateTime,
  resolveSessionSpotName,
} from '../../sessionHistoryUtils'
import { LEVELS, type ComboSessionStatsSnapshot, type SessionStatsSnapshot } from '../../sessionStats'
import { analyticsPresetLabel } from '../../analyticsRange'
import {
  ANALYTICS_PERIOD_OPTIONS,
  buildAthleteEvolution,
  type AnalyticsPeriod,
} from '../../teamAnalyticsStats'
import { comboLevelLabel, maneuverLabel, trainingModeLabel } from '../../i18n/labels'
import type {
  CoachAthleteLink,
  ManeuverKind,
  SessionAthleteFeedback,
  SurfSpot,
  TrainingSession,
} from '../../types'
import type { AthletePortalSheet } from './types'

const KINDS: ManeuverKind[] = ['rail', 'top-turn', 'progressive']

function useShareLabels(t: ReturnType<typeof useI18n>['t']) {
  return [
    { key: 'technicalStats' as const, label: t('ui.athleteSheets.shareTechnical') },
    { key: 'comboStats' as const, label: t('ui.athleteSheets.shareCombos') },
    { key: 'customStats' as const, label: t('ui.athleteSheets.shareCustom') },
    { key: 'sessionHistory' as const, label: t('ui.athleteSheets.shareHistory') },
    { key: 'heatDetails' as const, label: t('ui.athleteSheets.shareHeats') },
  ]
}

function RateBar({ value }: { value: number }) {
  return (
    <div className="rate-bar" role="presentation">
      <div className="rate-bar__fill" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  )
}

export type AthletePortalSheetProps = {
  sheet: AthletePortalSheet
  onClose: () => void
  auth: { name: string; pairingCode: string }
  activeLinks: CoachAthleteLink[]
  pendingLinks: CoachAthleteLink[]
  pairingError: string
  pairingBusy: string | null
  onCopyCode: () => void
  onPairingResponse: (linkId: string, accept: boolean) => void
  onLeaveCoach: (linkId: string) => void
  mySessions: TrainingSession[]
  athleteId: string
  technicalStats: SessionStatsSnapshot | null
  comboStats: ComboSessionStatsSnapshot | null
  sessionSummaries: { session: TrainingSession; headline: string }[]
  customSessions: TrainingSession[]
  heatDetails: AthleteHeatDetail[]
  sessionAthleteFeedback: SessionAthleteFeedback[]
  pendingCheckins: number
  pendingSessions: TrainingSession[]
  getSpot: (id: string) => SurfSpot | undefined
  coachName: (coachId: string) => string
}

export function AthletePortalSheetView(props: AthletePortalSheetProps) {
  switch (props.sheet) {
    case 'coaches':
      return <CoachesSheet {...props} />
    case 'shared-stats':
      return <SharedStatsSheet {...props} />
    case 'checkins':
      return <CheckinsSheet {...props} />
    case 'heats':
      return <HeatsSheet {...props} />
    case 'training-history':
      return <TrainingHistorySheet {...props} />
    case 'evolution':
      return <EvolutionSheet {...props} />
    default:
      return null
  }
}

function CoachesSheet({
  onClose,
  auth,
  activeLinks,
  pendingLinks,
  pairingError,
  pairingBusy,
  onCopyCode,
  onPairingResponse,
  onLeaveCoach,
}: AthletePortalSheetProps) {
  const { t } = useI18n()
  return (
    <div className="athlete-sheet">
      <ScreenHeader title={t('nav.linkedCoaches')} onBack={onClose} />
      <div className="athlete-sheet__body">
        <div className="ss-card pairing-panel">
          <h2 className="page-title">{t('ui.athleteSheets.pairingCode')}</h2>
          <p className="muted stats-panel__sub">{t('ui.athleteSheets.pairingCodeHint')}</p>
          <div className="pairing-code-box">
            <strong className="pairing-code-box__code">{auth.pairingCode || '—'}</strong>
            <button type="button" className="btn btn--ghost btn--small" onClick={onCopyCode}>
              {t('ui.athleteSheets.copy')}
            </button>
          </div>
          {pairingError ? <p className="login-error">{pairingError}</p> : null}
        </div>

        {pendingLinks.length > 0 ? (
          <div className="ss-card athlete-sheet__block">
            <h3 className="pairing-panel__title">{t('ui.athleteSheets.coachRequests')}</h3>
            <ul className="pairing-list">
              {pendingLinks.map((link) => (
                <li key={link.id} className="pairing-list__item pairing-list__item--actions">
                  <span className="pairing-list__info">
                    <strong>{link.coachName ?? 'Coach'}</strong>
                    <small>{t('ui.athleteSheets.wantsToLink')}</small>
                  </span>
                  <span className="pairing-list__buttons">
                    <button
                      type="button"
                      className="btn btn--primary btn--small"
                      disabled={pairingBusy === link.id}
                      onClick={() => onPairingResponse(link.id, true)}
                    >
                      {t('ui.athleteSheets.accept')}
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--small"
                      disabled={pairingBusy === link.id}
                      onClick={() => onPairingResponse(link.id, false)}
                    >
                      {t('ui.athleteSheets.decline')}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="ss-card athlete-sheet__block">
          <h3 className="pairing-panel__title">{t('ui.athleteSheets.linkedCoachesTitle')}</h3>
          {activeLinks.length > 0 ? (
            <ul className="pairing-list">
              {activeLinks.map((link) => (
                <li key={link.id} className="pairing-list__item pairing-list__item--actions">
                  <span className="pairing-list__info">
                    <strong>{link.coachName ?? 'Coach'}</strong>
                    <small>{t('ui.athleteSheets.active')}</small>
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    disabled={pairingBusy === link.id}
                    onClick={() => onLeaveCoach(link.id)}
                  >
                    {t('ui.athleteSheets.leave')}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">{t('ui.athleteSheets.noCoachesLinked')}</p>
          )}
        </div>
      </div>
    </div>
  )
}

function SharedStatsSheet({
  onClose,
  activeLinks,
  technicalStats,
  comboStats,
  customSessions,
  athleteId,
  getSpot,
  coachName,
}: AthletePortalSheetProps) {
  const { t } = useI18n()
  const shareLabels = useShareLabels(t)
  const sharingCoaches = activeLinks.filter((link) =>
    shareLabels.some(({ key }) => link.shareSettings[key]),
  )

  return (
    <div className="athlete-sheet">
      <ScreenHeader title={t('nav.sharedStatistics')} onBack={onClose} />
      <div className="athlete-sheet__body">
        <div className="ss-card athlete-sheet__block">
          <h2 className="page-title">{t('ui.athleteSheets.whatEachCoachShares')}</h2>
          <p className="muted stats-panel__sub">{t('athlete.sheets.shareIntro')}</p>
          {sharingCoaches.length > 0 ? (
            <ul className="athlete-share-coaches">
              {sharingCoaches.map((link) => (
                <li key={link.id} className="athlete-share-coaches__item">
                  <strong>{link.coachName ?? 'Coach'}</strong>
                  <div className="athlete-share-coaches__tags">
                    {shareLabels.filter(({ key }) => link.shareSettings[key]).map(({ key, label }) => (
                      <span key={key} className="athlete-share-coaches__tag">
                        {label}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">{t('ui.athleteSheets.noCoachSharedStats')}</p>
          )}
        </div>

        {technicalStats ? (
          <div className="ss-card stats-panel athlete-sheet__block">
            <h2 className="stats-panel__title">{t('ui.athleteSheets.technicalTraining')}</h2>
            <p className="muted stats-panel__sub">
              {t('ui.stats.successesInAttempts', {
                successes: technicalStats.successfulManeuvers,
                attempts: technicalStats.totalManeuvers,
              })}
            </p>
            <div className="kpi-grid athlete-portal__kpi athlete-portal__kpi--compact">
              <article className="kpi-card kpi-card--success">
                <span className="kpi-card__label">{t('ui.stats.overallSuccess')}</span>
                <strong className="kpi-card__value">{technicalStats.overallSuccessRate}%</strong>
                <RateBar value={technicalStats.overallSuccessRate} />
              </article>
            </div>
            <SideCompareChart
              title={t('athlete.sheets.allManeuvers')}
              overallRate={technicalStats.overallSuccessRate}
              bySide={technicalStats.bySide}
            />
            <div className="side-chart-stack athlete-portal__stack">
              {KINDS.map((kind) => {
                const block = technicalStats.byKind[kind]
                if (block.total === 0) return null
                return (
                  <SideCompareChart
                    key={kind}
                    title={maneuverLabel(kind)}
                    subtitle={t('athlete.sheets.successesOverall', {
                      successes: block.successes,
                      total: block.total,
                    })}
                    overallRate={block.rate}
                    bySide={block.bySide}
                  />
                )
              })}
            </div>
          </div>
        ) : null}

        {comboStats ? (
          <div className="ss-card stats-panel athlete-sheet__block">
            <h2 className="stats-panel__title">{t('ui.athleteSheets.combos')}</h2>
            <p className="muted stats-panel__sub">
              {t('ui.stats.successesInAttempts', {
                successes: comboStats.successfulAttempts,
                attempts: comboStats.totalAttempts,
              })}
            </p>
            <div className="kpi-grid athlete-portal__kpi athlete-portal__kpi--compact">
              <article className="kpi-card kpi-card--success">
                <span className="kpi-card__label">{t('ui.stats.overallSuccess')}</span>
                <strong className="kpi-card__value">{comboStats.overallSuccessRate}%</strong>
                <RateBar value={comboStats.overallSuccessRate} />
              </article>
            </div>
            <SideCompareChart
              title={t('athlete.sheets.allComboLevels')}
              overallRate={comboStats.overallSuccessRate}
              bySide={comboStats.bySide}
            />
            <div className="side-chart-stack athlete-portal__stack">
              {LEVELS.map((lvl) => {
                const row = comboStats.byLevel[lvl]
                if (row.attempts === 0) return null
                return (
                  <SideCompareChart
                    key={String(lvl)}
                    title={comboLevelLabel(lvl)}
                    subtitle={t('athlete.sheets.successesOverall', {
                      successes: row.successes,
                      total: row.attempts,
                    })}
                    overallRate={row.rate}
                    bySide={row.bySide}
                  />
                )
              })}
            </div>
          </div>
        ) : null}

        {customSessions.length > 0 ? (
          <div className="ss-card stats-panel athlete-sheet__block">
            <h2 className="stats-panel__title">{t('ui.athleteSheets.customTraining')}</h2>
            <p className="muted stats-panel__sub">
              {t('ui.manageAthletes.customStats.hint')}
            </p>
            <AthleteCustomSessionsList
              sessions={customSessions}
              athleteId={athleteId}
              getSpot={getSpot}
              coachName={coachName}
            />
          </div>
        ) : null}

        {!technicalStats && !comboStats && customSessions.length === 0 ? (
          <div className="ss-card athlete-sheet__block">
            <p className="muted">{t('athlete.sheets.askCoachesShare')}</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function CheckinsSheet({
  onClose,
  athleteId,
  mySessions,
  sessionAthleteFeedback,
  activeLinks,
  coachName,
}: AthletePortalSheetProps) {
  const { t } = useI18n()
  const { openSessionFeedback } = useApp()
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null)

  const psychologyCoachIds = useMemo(
    () => coachIdsWithPsychologyCheckins(activeLinks),
    [activeLinks],
  )

  const feedbackBySessionId = useMemo(() => {
    const map = new Map<string, SessionAthleteFeedback>()
    for (const row of sessionAthleteFeedback) {
      if (row.athleteId === athleteId && feedbackHasPsychologySurvey(row)) {
        map.set(row.sessionId, row)
      }
    }
    return map
  }, [sessionAthleteFeedback, athleteId])

  const checkinSessions = useMemo(
    () =>
      mySessions
        .filter(
          (session) => Boolean(session.endedAt) && psychologyCoachIds.has(session.coachId),
        )
        .sort(
          (a, b) =>
            new Date(b.endedAt ?? b.startedAt).getTime() -
            new Date(a.endedAt ?? a.startedAt).getTime(),
        )
        .map((session) => ({
          session,
          feedback: feedbackBySessionId.get(session.id) ?? null,
          completed: feedbackBySessionId.has(session.id),
        })),
    [mySessions, psychologyCoachIds, feedbackBySessionId],
  )

  const pendingCount = checkinSessions.filter((row) => !row.completed).length

  const toggleSession = (sessionId: string) => {
    setExpandedSessionId((current) => (current === sessionId ? null : sessionId))
  }

  return (
    <div className="athlete-sheet">
      <ScreenHeader title={t('nav.mentalCheckins')} onBack={onClose} />
      <div className="athlete-sheet__body">
        {checkinSessions.length > 0 ? (
          <div className="ss-card athlete-sheet__block">
            <h2 className="page-title">{t('ui.athleteSheets.trainingSessions')}</h2>
            <p className="muted stats-panel__sub">
              {pendingCount > 0
                ? `${pendingCount} check-in${pendingCount === 1 ? '' : 's'} still waiting. Tap a session to view details or complete it.`
                : 'Tap a completed session to review your answers.'}
            </p>
            <ul className="athlete-checkin-list">
              {checkinSessions.map(({ session, feedback, completed }) => {
                const sessionDate = session.endedAt ?? session.startedAt
                const expanded = expandedSessionId === session.id
                return (
                  <li
                    key={session.id}
                    className={
                      completed
                        ? 'athlete-checkin-list__item athlete-checkin-list__item--done'
                        : 'athlete-checkin-list__item athlete-checkin-list__item--pending'
                    }
                  >
                    <button
                      type="button"
                      className="athlete-checkin-list__row"
                      aria-expanded={expanded}
                      onClick={() => toggleSession(session.id)}
                    >
                      <div className="athlete-checkin-list__summary">
                        <strong>{trainingModeLabel(session.mode)}</strong>
                        <p className="muted">
                          {formatSessionDateTime(sessionDate)} · {coachName(session.coachId)}
                        </p>
                      </div>
                      {completed && feedback ? (
                        <span className="athlete-checkin-list__badge athlete-checkin-list__badge--done">
                          {averagePsychologyScore(feedback.psychologyScores!).toFixed(1)}/5
                        </span>
                      ) : (
                        <span className="athlete-checkin-list__badge athlete-checkin-list__badge--pending">
                          Pending
                        </span>
                      )}
                    </button>

                    {expanded && completed && feedback ? (
                      <div className="athlete-checkin-list__detail">
                        <ul className="athlete-checkin-timeline__scores">
                          {PSYCHOLOGY_SURVEY_QUESTIONS.map((question) => (
                            <li key={question.id}>
                              <span>{t(psychologyQuestionLabelKey(question.id))}</span>
                              <strong>{feedback.psychologyScores![question.id]}/5</strong>
                            </li>
                          ))}
                        </ul>
                        {feedback.writtenNote?.trim() ? (
                          <p className="athlete-checkin-timeline__note">{feedback.writtenNote}</p>
                        ) : null}
                      </div>
                    ) : null}

                    {expanded && !completed ? (
                      <div className="athlete-checkin-list__prompt" role="status">
                        <p>
                          You have not completed this check-in yet. It only takes a minute and helps
                          your coach support you between sessions.
                        </p>
                        <button
                          type="button"
                          className="btn btn--primary btn--block"
                          onClick={() => openSessionFeedback(session.id)}
                        >
                          Fill in check-in now
                        </button>
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </div>
        ) : (
          <div className="ss-card athlete-sheet__block">
            <p className="muted">
              No mental check-ins yet. When a coach enables them, you&apos;ll answer after each
              session.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function HeatsSheet({ onClose, heatDetails, mySessions, coachName }: AthletePortalSheetProps) {
  const { t } = useI18n()
  const sessionCoach = useMemo(
    () => new Map(mySessions.map((session) => [session.id, session.coachId])),
    [mySessions],
  )

  return (
    <div className="athlete-sheet">
      <ScreenHeader title={t('nav.heatHistory')} onBack={onClose} />
      <div className="athlete-sheet__body">
        {heatDetails.length > 0 ? (
          <ul className="athlete-history-list athlete-history-list--cards">
            {heatDetails.map((heat) => (
              <li key={`${heat.sessionId}-${heat.heatLabel}-${heat.sessionEndedAt}`}>
                <div>
                  <strong>{heat.heatLabel}</strong>
                  <p className="muted">
                    {formatSessionDate(heat.sessionEndedAt)} ·{' '}
                    {coachName(sessionCoach.get(heat.sessionId) ?? '')}
                  </p>
                </div>
                <div className="athlete-history-list__meta">
                  <span>{formatHeatTotal(heat.total)}</span>
                  <span className={heat.won ? 'athlete-badge athlete-badge--win' : 'athlete-badge'}>
                    {heat.won ? 'Win' : `#${heat.placement}`}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="ss-card athlete-sheet__block">
            <p className="muted">{t('ui.athleteSheets.noHeatResults')}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function TrainingHistorySheet({
  onClose,
  sessionSummaries,
  activeLinks,
  athleteId,
  getSpot,
  coachName,
}: AthletePortalSheetProps) {
  const { t } = useI18n()
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null)
  const customStatsCoachIds = useMemo(
    () =>
      new Set(
        activeLinks.filter((link) => link.shareSettings.customStats).map((link) => link.coachId),
      ),
    [activeLinks],
  )

  const toggleSession = (sessionId: string) => {
    setExpandedSessionId((current) => (current === sessionId ? null : sessionId))
  }

  return (
    <div className="athlete-sheet">
      <ScreenHeader title={t('nav.trainingHistory')} onBack={onClose} />
      <div className="athlete-sheet__body">
        {sessionSummaries.length > 0 ? (
          <ul className="athlete-history-list athlete-history-list--cards">
            {sessionSummaries.map(({ session, headline }) => {
              const canExpand =
                session.mode === 'custom' && customStatsCoachIds.has(session.coachId)
              const expanded = expandedSessionId === session.id

              if (canExpand) {
                return (
                  <li
                    key={session.id}
                    className="athlete-history-list__item athlete-history-list__item--expandable"
                  >
                    <button
                      type="button"
                      className="athlete-history-list__row"
                      aria-expanded={expanded}
                      onClick={() => toggleSession(session.id)}
                    >
                      <div>
                        <strong>{trainingModeLabel(session.mode)}</strong>
                        <p className="muted">
                          {resolveSessionSpotName(session, getSpot)} · {session.condition} ·{' '}
                          {formatSessionDate(session.endedAt ?? session.startedAt)}
                        </p>
                        <p className="athlete-history-list__coach">{coachName(session.coachId)}</p>
                      </div>
                      <div className="athlete-history-list__meta">
                        <span>{headline}</span>
                      </div>
                    </button>
                    {expanded ? (
                      <div className="athlete-history-list__detail">
                        <AthleteCustomSessionStatsDetail session={session} athleteId={athleteId} />
                      </div>
                    ) : null}
                  </li>
                )
              }

              return (
                <li key={session.id}>
                  <div>
                    <strong>{trainingModeLabel(session.mode)}</strong>
                    <p className="muted">
                      {resolveSessionSpotName(session, getSpot)} · {session.condition} ·{' '}
                      {formatSessionDate(session.endedAt ?? session.startedAt)}
                    </p>
                    <p className="athlete-history-list__coach">{coachName(session.coachId)}</p>
                  </div>
                  <div className="athlete-history-list__meta">
                    <span>{headline}</span>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="ss-card athlete-sheet__block">
            <p className="muted">{t('ui.athleteSheets.noTrainingHistory')}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function EvolutionSheet({ onClose, mySessions, athleteId }: AthletePortalSheetProps) {
  const { t } = useI18n()
  const [period, setPeriod] = useState<AnalyticsPeriod>('6m')
  const points = useMemo(
    () => buildAthleteEvolution(mySessions, athleteId, period),
    [mySessions, athleteId, period],
  )

  return (
    <div className="athlete-sheet">
      <ScreenHeader title={t('nav.evolution')} onBack={onClose} />
      <div className="athlete-sheet__body">
        <EvolutionLineChart
          title={`${t('nav.evolution')} · ${analyticsPresetLabel(period, 'short')}`}
          subtitle={t('athlete.sheets.evolutionSubtitle')}
          points={points}
          period={period}
          periodOptions={ANALYTICS_PERIOD_OPTIONS.map((option) => ({
            id: option.id,
            label: analyticsPresetLabel(option.id, 'long'),
            shortLabel: analyticsPresetLabel(option.id, 'short'),
          }))}
          onPeriodChange={setPeriod}
          periodColumnLabel={
            period === '1w'
              ? t('athlete.sheets.periodDay')
              : period === '1m'
                ? t('athlete.sheets.periodWeek')
                : t('athlete.sheets.periodMonth')
          }
        />
      </div>
    </div>
  )
}
