import { sortCustomLevels } from '../customTrainingUtils'
import { useI18n } from '../i18n'
import type { CustomButton } from '../types'

type Props = {
  button: CustomButton
  step: 'level' | 'outcome'
  selectedLevelId?: string | null
  onPickLevel: (levelId: string) => void
  onPickOutcome: (success: boolean) => void
  onClose: () => void
}

export function CustomAttemptModal({
  button,
  step,
  selectedLevelId,
  onPickLevel,
  onPickOutcome,
  onClose,
}: Props) {
  const { t, messages } = useI18n()
  const r = messages.session.register as Record<string, string>
  const levels = sortCustomLevels(button.levels)
  const successLabel = r.success ?? 'Complete'
  const failLabel = r.fail ?? 'Fail'

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal sheet sheet--maneuver"
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-attempt-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__head sheet__head--pro">
          <div>
            <p className="sheet__eyebrow">{r.quickLog ?? 'Quick log'}</p>
            <h2 id="custom-attempt-title">{button.label}</h2>
          </div>
          <button type="button" className="sheet__close" onClick={onClose} aria-label={t('common.close')}>
            ✕
          </button>
        </div>

        {step === 'level' && levels.length > 0 ? (
          <div className="custom-level-grid">
            {levels.map((level) => (
              <button
                key={level.id}
                type="button"
                className={
                  selectedLevelId === level.id ? 'key key--custom key--active' : 'key key--custom'
                }
                style={{ borderColor: button.color }}
                onClick={() => onPickLevel(level.id)}
              >
                {level.label}
              </button>
            ))}
          </div>
        ) : null}

        {step === 'outcome' ? (
          <div className="custom-outcome-pick">
            <button
              type="button"
              className="btn-outcome btn-outcome--ok btn-outcome--labeled"
              aria-label={successLabel}
              onClick={() => onPickOutcome(true)}
            >
              <span className="btn-outcome__icon" aria-hidden="true">
                ✓
              </span>
              <span className="btn-outcome__label">{successLabel}</span>
            </button>
            <button
              type="button"
              className="btn-outcome btn-outcome--fail btn-outcome--labeled"
              aria-label={failLabel}
              onClick={() => onPickOutcome(false)}
            >
              <span className="btn-outcome__icon" aria-hidden="true">
                ✕
              </span>
              <span className="btn-outcome__label">{failLabel}</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
