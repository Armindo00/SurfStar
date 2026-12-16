import { useI18n } from '../i18n'

type Props = {
  speed: number
  control: number
  release: number
  title?: string
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div className="equipment-rating">
      <div className="equipment-rating__head">
        <span>{label}</span>
        <strong>{value}/10</strong>
      </div>
      <div className="equipment-rating__track" role="presentation">
        <div className="equipment-rating__fill" style={{ width: `${value * 10}%` }} />
      </div>
    </div>
  )
}

export function EquipmentRatingChart({ speed, control, release, title }: Props) {
  const { t } = useI18n()
  return (
    <div className="equipment-rating-chart">
      {title ? <h3 className="equipment-rating-chart__title">{title}</h3> : null}
      <Bar label={t('ui.material.speed')} value={speed} />
      <Bar label={t('ui.material.control')} value={control} />
      <Bar label={t('ui.material.release')} value={release} />
    </div>
  )
}
