import { PackCard } from '../components/PackCard'
import { AppLogo } from '../components/AppLogo'
import { getPlan, formatPlanPrice, formatPlanPriceSuffix, getPlanDisplayPrice } from '../plans'
import {
  formatLaunchPromoCurrency,
  getLaunchPromoDisplayPrice,
  LAUNCH_PROMO,
  planEligibleForLaunchPromo,
} from '../launchPromo'
import { useI18n } from '../i18n'

/** DEV-only screen to review launch promo A (pricing) + C (checkout) together. */
export function LaunchPromoPreviewView() {
  const { t } = useI18n()
  const plan = getPlan('club')
  const interval = 'monthly' as const
  const launchPrice = getLaunchPromoDisplayPrice(plan, interval)
  const showLaunchPromo = planEligibleForLaunchPromo(plan) && launchPrice !== null
  const priceSuffix = formatPlanPriceSuffix(interval)
  const listDisplayPrice = getPlanDisplayPrice(plan, interval)
  const launchDiscountAmount =
    showLaunchPromo && launchPrice !== null ? Math.max(0, Math.round(listDisplayPrice) - launchPrice) : 0

  return (
    <div className="auth-page launch-promo-preview">
      <div className="launch-promo-preview__inner">
        <header className="launch-promo-preview__head">
          <AppLogo size="md" />
          <h1>Launch promo · A + C</h1>
          <p className="muted">Pré-visualização dos ecrãs reais (planos + checkout)</p>
        </header>

        <section className="launch-promo-preview__block" id="promo-pricing">
          <h2>A · Planos</h2>
          <PackCard planId="club" billingInterval="monthly" selected onSelect={() => undefined} />
        </section>

        <section className="launch-promo-preview__block" id="promo-checkout">
          <h2>C · Checkout</h2>
          <div className={`checkout-summary${showLaunchPromo ? ' checkout-summary--promo' : ''}`}>
            <div>
              <span className="checkout-summary__label">{t('ui.checkout.selectedPlan')}</span>
              <strong>{plan.name}</strong>
              {showLaunchPromo ? (
                <span className="checkout-summary__chip">
                  {t('ui.checkout.launchChip', { percent: LAUNCH_PROMO.percentOff })}
                </span>
              ) : null}
            </div>
            {showLaunchPromo && launchPrice !== null ? (
              <div className="checkout-summary__promo">
                <div className="checkout-summary__promo-row">
                  <span>{t('ui.checkout.listPrice')}</span>
                  <span className="checkout-summary__was">
                    {formatPlanPrice(plan, interval)}
                    {priceSuffix}
                  </span>
                </div>
                <div className="checkout-summary__promo-row checkout-summary__promo-row--discount">
                  <span>{t('ui.checkout.launchDiscount', { percent: LAUNCH_PROMO.percentOff })}</span>
                  <span>−{formatLaunchPromoCurrency(launchDiscountAmount, plan.currency)}</span>
                </div>
                <div className="checkout-summary__promo-row checkout-summary__promo-row--now">
                  <span>{t('ui.checkout.payNow')}</span>
                  <strong>
                    {formatLaunchPromoCurrency(launchPrice, plan.currency)}
                    {priceSuffix}
                  </strong>
                </div>
                <p className="checkout-summary__after muted">
                  {t('ui.checkout.afterPromo', {
                    months: LAUNCH_PROMO.durationMonths,
                    price: formatPlanPrice(plan, interval),
                    suffix: priceSuffix,
                  })}
                </p>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  )
}
