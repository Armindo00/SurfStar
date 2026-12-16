import { computeCustomSessionStats } from '../customTrainingStats'
import { useI18n } from '../i18n'
import { trainingModeLabel } from '../i18n/labels'
import type { TrainingSession } from '../types'
import { CustomButtonStatsList } from './CustomButtonStatsList'

function RateBar({ value }: { value: number }) {
  return (
    <div className="rate-bar rate-bar--ok" role="presentation">
      <div className="rate-bar__fill" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  )
}

type Props = {
  session: TrainingSession
  athleteId?: string | null
  /** Extra KPI shown in live coach stats (wave count). */
  showWaves?: boolean
}

export function CustomSessionStatsReport({ session, athleteId, showWaves = false }: Props) {
  const { t } = useI18n()
  const stats = computeCustomSessionStats(session, athleteId)
  const templateName = session.customTemplateName ?? t('ui.session.customTrainingFallback')
  const drillCount = stats.byButton.length
  const meta = showWaves
    ? t('ui.stats.customReportMetaWithWaves', {
        attempts: stats.totalAttempts,
        waves: stats.waveStats.totalWaves,
        drills: drillCount,
      })
    : t('ui.stats.customReportMeta', {
        attempts: stats.totalAttempts,
        drills: drillCount,
      })

  return (
    <div className="custom-stats-report">
      <section className="custom-stats-report__card">
        <header className="custom-stats-report__head">
          <p className="custom-stats-report__mode">{trainingModeLabel('custom')}</p>
          <h3 className="custom-stats-report__title">{templateName}</h3>
          <p className="custom-stats-report__meta">{meta}</p>
        </header>
        <div className="custom-stats-report__kpis">
          <div className="custom-stats-report__kpi">
            <span className="custom-stats-report__kpi-label">{t('ui.stats.attempts')}</span>
            <strong className="custom-stats-report__kpi-value">{stats.totalAttempts}</strong>
          </div>
          <div className="custom-stats-report__kpi-split" aria-hidden="true" />
          <div className="custom-stats-report__kpi custom-stats-report__kpi--ok">
            <span className="custom-stats-report__kpi-label">{t('ui.stats.overallSuccess')}</span>
            <strong className="custom-stats-report__kpi-value">{stats.overallSuccessRate}%</strong>
            <RateBar value={stats.overallSuccessRate} />
          </div>
        </div>
      </section>

      <CustomButtonStatsList buttons={stats.byButton} />
    </div>
  )
}
