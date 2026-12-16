import { useEffect, useRef, useState, type FormEvent } from 'react'
import { formatHeatScore, parseHeatScoreInput } from '../heatUtils'
import { useI18n } from '../i18n'

type Props = {
  athleteName: string
  onClose: () => void
  onSave: (score: number) => void
  initialScore?: number
  title?: string
}

const PAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'] as const

function appendScoreDigit(raw: string, key: string): string {
  if (key === '⌫') return raw.slice(0, -1)
  if (key === '.') {
    if (raw.includes('.') || raw.includes(',')) return raw
    return raw ? `${raw}.` : '0.'
  }
  if (raw === '0' && key !== '.') return key
  const next = `${raw}${key}`
  const normalized = next.replace(',', '.')
  const [, decimals = ''] = normalized.split('.')
  if (decimals.length > 2) return raw
  const value = Number(normalized)
  if (Number.isFinite(value) && value > 10) return raw
  return next
}

export function HeatScoreModal({
  athleteName,
  onClose,
  onSave,
  initialScore,
  title,
}: Props) {
  const { t, messages } = useI18n()
  const h = messages.session.heat as Record<string, string>
  const r = messages.session.register as Record<string, string>
  const [raw, setRaw] = useState(initialScore !== undefined ? String(initialScore) : '')
  const [error, setError] = useState('')
  const sheetRef = useRef<HTMLDivElement>(null)
  const displayRef = useRef<HTMLParagraphElement>(null)

  const preview = parseHeatScoreInput(raw)
  const modalTitle = title ?? h.waveScore

  useEffect(() => {
    const syncToViewport = () => {
      const sheet = sheetRef.current
      if (!sheet) return
      const vv = window.visualViewport
      if (!vv) {
        sheet.style.maxHeight = ''
        sheet.style.transform = ''
        return
      }
      // Keep the score sheet inside the visible viewport (above the soft keyboard).
      const offsetTop = Math.max(0, vv.offsetTop)
      const available = Math.max(240, vv.height - 24)
      sheet.style.maxHeight = `${available}px`
      sheet.style.transform = offsetTop > 0 ? `translateY(${offsetTop}px)` : ''
      displayRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }

    syncToViewport()
    window.visualViewport?.addEventListener('resize', syncToViewport)
    window.visualViewport?.addEventListener('scroll', syncToViewport)
    window.addEventListener('resize', syncToViewport)
    return () => {
      window.visualViewport?.removeEventListener('resize', syncToViewport)
      window.visualViewport?.removeEventListener('scroll', syncToViewport)
      window.removeEventListener('resize', syncToViewport)
    }
  }, [])

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    const score = parseHeatScoreInput(raw)
    if (score === null) {
      setError(h.scoreRangeError)
      return
    }
    onSave(score)
  }

  return (
    <div className="modal-backdrop modal-backdrop--score" role="presentation" onClick={onClose}>
      <div
        ref={sheetRef}
        className="modal sheet sheet--form sheet--heat-score"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__head sheet__head--pro">
          <div>
            <p className="sheet__eyebrow">{modalTitle}</p>
            <h2>{athleteName}</h2>
          </div>
          <button type="button" className="sheet__close" onClick={onClose} aria-label={t('common.close')}>
            ✕
          </button>
        </div>

        <form className="form-pro heat-score-form" onSubmit={submit}>
          <p className="field-label">{h.scoreRange}</p>
          <p
            ref={displayRef}
            className={`heat-score-display${raw ? '' : ' heat-score-display--empty'}`}
            aria-live="polite"
          >
            {raw || h.scorePlaceholder}
          </p>
          {/* Hidden field keeps form semantics without summoning the OS keyboard. */}
          <input type="hidden" value={raw} readOnly />

          <div className="heat-score-pad" role="group" aria-label={h.scoreRange}>
            {PAD_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={`heat-score-pad__key${key === '⌫' ? ' heat-score-pad__key--action' : ''}`}
                onClick={() => {
                  setRaw((prev) => appendScoreDigit(prev, key))
                  setError('')
                }}
              >
                {key}
              </button>
            ))}
          </div>

          {preview !== null ? (
            <p className="heat-score-preview">
              {t('session.heat.savedAs', { score: formatHeatScore(preview) })}
            </p>
          ) : null}
          {error ? <p className="login-error">{error}</p> : null}
          <button type="submit" className="btn btn--primary btn--block btn--lg">
            {initialScore !== undefined ? r.saveChanges : h.logWave}
          </button>
        </form>
      </div>
    </div>
  )
}
