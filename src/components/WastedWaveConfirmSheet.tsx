import { useApp } from '../AppContext'
import { useI18n } from '../i18n'

export function WastedWaveConfirmSheet() {
  const {
    wastedWaveConfirm,
    closeWastedWaveConfirm,
    confirmWastedWaveAndReturnToAthletes,
  } = useApp()
  const { messages, t } = useI18n()
  const s = messages.components.wastedWaveConfirm

  if (!wastedWaveConfirm) return null

  const title =
    wastedWaveConfirm.hasPotential ? s.titleWithPotential : s.titleNoPotential

  return (
    <div className="modal-backdrop" role="presentation" onClick={closeWastedWaveConfirm}>
      <div
        className="modal sheet sheet--form close-wave-sheet"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="wasted-wave-title"
        aria-describedby="wasted-wave-desc"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet__head sheet__head--pro">
          <div>
            <p className="sheet__eyebrow">{s.eyebrow}</p>
            <h2 id="wasted-wave-title">{title}</h2>
          </div>
          <button
            type="button"
            className="sheet__close"
            onClick={closeWastedWaveConfirm}
            aria-label={t('common.close')}
          >
            ✕
          </button>
        </div>

        <p id="wasted-wave-desc" className="muted leave-session-sheet__intro">
          {s.intro}
        </p>

        <div className="sea-confirm-actions">
          <button
            type="button"
            className="btn btn--primary btn--block btn--lg"
            onClick={confirmWastedWaveAndReturnToAthletes}
          >
            {s.yes}
          </button>
          <button type="button" className="btn btn--ghost btn--block" onClick={closeWastedWaveConfirm}>
            {s.no}
          </button>
        </div>
      </div>
    </div>
  )
}
