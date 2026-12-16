import { useI18n } from '../i18n'

type Props = {
  setupLabel: string
  dateLabel: string
  speed: number
  control: number
  release: number
  notes?: string | null
  coachLabel?: string | null
}

function MetricRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="equipment-eval-card__metric">
      <span>{label}</span>
      <div className="equipment-eval-card__track" role="presentation">
        <div
          className="equipment-eval-card__fill"
          style={{ width: `${Math.min(100, Math.max(0, value * 10))}%` }}
        />
      </div>
      <strong>
        {value}/10
      </strong>
    </div>
  )
}

export function averageEquipmentScore(speed: number, control: number, release: number): number {
  return Math.round(((speed + control + release) / 3) * 10) / 10
}

export function EquipmentEvaluationCard({
  setupLabel,
  dateLabel,
  speed,
  control,
  release,
  notes,
  coachLabel,
}: Props) {
  const { t } = useI18n()
  const averageLabel = averageEquipmentScore(speed, control, release).toFixed(1)

  return (
    <article className="equipment-eval-card">
      {coachLabel ? <span className="equipment-eval-card__coach">{coachLabel}</span> : null}
      <header className="equipment-eval-card__hero">
        <div className="equipment-eval-card__hero-top">
          <strong className="equipment-eval-card__setup">{setupLabel}</strong>
          <span className="equipment-eval-card__date">{dateLabel}</span>
        </div>
        <div className="equipment-eval-card__score">
          <em>{averageLabel}</em>
          <small>{t('ui.material.averageOutOfTen')}</small>
        </div>
      </header>
      <div className="equipment-eval-card__body">
        <MetricRow label={t('ui.material.speed')} value={speed} />
        <MetricRow label={t('ui.material.control')} value={control} />
        <MetricRow label={t('ui.material.release')} value={release} />
        {notes?.trim() ? <p className="equipment-eval-card__note">{notes.trim()}</p> : null}
      </div>
    </article>
  )
}
