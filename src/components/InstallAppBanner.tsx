import { useCallback, useEffect, useState } from 'react'
import { useApp } from '../AppContext'
import { useI18n } from '../i18n'
import {
  dismissInstallPrompt,
  isIos,
  shouldOfferInstall,
  type BeforeInstallPromptEvent,
} from '../pwaInstall'

export function InstallAppBanner() {
  const { messages, t } = useI18n()
  const { activeSession } = useApp()
  const b = messages.components.installAppBanner
  const [visible, setVisible] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [busy, setBusy] = useState(false)
  const [showSteps, setShowSteps] = useState(false)

  useEffect(() => {
    if (!shouldOfferInstall()) return

    // Delay so the portal first paint is not crushed by the install card.
    const timer = window.setTimeout(() => setVisible(true), 1200)

    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      setDeferredPrompt(event as BeforeInstallPromptEvent)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
    }
  }, [])

  const close = useCallback(() => {
    dismissInstallPrompt()
    setVisible(false)
  }, [])

  const install = useCallback(async () => {
    if (!deferredPrompt) return
    setBusy(true)
    try {
      await deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        dismissInstallPrompt()
        setVisible(false)
      }
    } finally {
      setDeferredPrompt(null)
      setBusy(false)
    }
  }, [deferredPrompt])

  useEffect(() => {
    document.body.classList.toggle('has-install-banner', visible && !activeSession)
    return () => {
      document.body.classList.remove('has-install-banner')
    }
  }, [visible, activeSession])

  if (!visible || activeSession) return null

  const ios = isIos()
  const canNativeInstall = !ios && Boolean(deferredPrompt)

  return (
    <aside className="install-banner" role="region" aria-label={b.ariaLabel}>
      <div className="install-banner__inner">
        <div className="install-banner__copy">
          <p className="install-banner__eyebrow">{b.eyebrow}</p>
          <h2 className="install-banner__title">{b.title}</h2>
          {showSteps ? (
            ios ? (
              <ol className="install-banner__steps">
                {b.iosSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            ) : (
              <p className="install-banner__text">{canNativeInstall ? b.androidPrompt : b.androidManual}</p>
            )
          ) : null}
        </div>

        <div className="install-banner__actions">
          {canNativeInstall ? (
            <button type="button" className="btn btn--primary btn--small" disabled={busy} onClick={install}>
              {busy ? t('common.pleaseWait') : b.install}
            </button>
          ) : !showSteps ? (
            <button type="button" className="btn btn--primary btn--small" onClick={() => setShowSteps(true)}>
              {b.how}
            </button>
          ) : null}
          <button type="button" className="btn btn--ghost btn--small" onClick={close}>
            {showSteps || canNativeInstall ? b.gotIt : b.notNow}
          </button>
        </div>
      </div>
    </aside>
  )
}
