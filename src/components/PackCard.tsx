import {
  formatAnnualBillingNote,
  formatPlanPrice,
  formatPlanPriceSuffix,
  formatPlanTotalPrice,
  getPlan,
  comparisonFeatureLabel,
  formatPlanPricePerYearSuffix,
  getVisibleComparisonFeatures,
  isApprovalRequiredPlan,
  isCoachPremiumExclusiveFeature,
  planHasComparisonFeature,
  usesManualPaymentFlow,
  type BillingInterval,
  type PlanId,
} from '../plans'
import {
  formatLaunchPromoCurrency,
  getLaunchPromoDisplayPrice,
  getLaunchPromoTotalPrice,
  LAUNCH_PROMO,
  planEligibleForLaunchPromo,
} from '../launchPromo'
import { getLocale, useI18n } from '../i18n'

type Props = {
  planId: PlanId
  billingInterval?: BillingInterval
  selected?: boolean
  onSelect: (planId: PlanId) => void
  onOpenDetail?: (planId: PlanId) => void
}

export function PackCard({
  planId,
  billingInterval = 'monthly',
  selected,
  onSelect,
  onOpenDetail,
}: Props) {
  const { messages, t } = useI18n()
  const p = messages.plans.packCard
  const plan = getPlan(planId)
  const approvalRequired = isApprovalRequiredPlan(planId)
  const manualFlow = usesManualPaymentFlow()
  const visibleFeatures = getVisibleComparisonFeatures(planId)
  const includedFeatures = visibleFeatures.filter((feature) =>
    planHasComparisonFeature(planId, feature),
  )
  const launchPrice = getLaunchPromoDisplayPrice(plan, billingInterval)
  const launchTotalPrice = getLaunchPromoTotalPrice(plan, billingInterval)
  const showLaunchPromo = planEligibleForLaunchPromo(plan) && launchPrice !== null
  const endsDate = new Date(`${LAUNCH_PROMO.endsOn}T12:00:00`).toLocaleDateString(getLocale(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const badgeCount =
    (showLaunchPromo ? 1 : 0) + (plan.highlighted ? 1 : 0) + (approvalRequired ? 1 : 0)
  const cardClass = [
    'pack-card',
    plan.highlighted ? 'pack-card--highlighted' : '',
    selected ? 'pack-card--selected' : '',
    approvalRequired ? 'pack-card--approval' : '',
    badgeCount > 0 ? 'pack-card--has-badges' : '',
    badgeCount > 1 ? 'pack-card--multi-badge' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={cardClass}>
      {badgeCount > 0 ? (
        <div className="pack-card__badges">
          {showLaunchPromo ? (
            <span className="pack-card__badge pack-card__badge--launch">
              {t('plans.packCard.launchBadge', { percent: LAUNCH_PROMO.percentOff })}
            </span>
          ) : null}
          {plan.highlighted ? <span className="pack-card__badge">{p.mostPopular}</span> : null}
          {approvalRequired ? (
            <span className="pack-card__badge pack-card__badge--muted">{p.byApproval}</span>
          ) : null}
        </div>
      ) : null}

      <header className="pack-card__head">
        <button
          type="button"
          className="pack-card__name-link"
          onClick={() => onOpenDetail?.(planId)}
        >
          <h3 className="pack-card__name">{plan.name}</h3>
          {onOpenDetail ? <span className="pack-card__name-hint">{p.seeAllFeatures}</span> : null}
        </button>
      </header>

      {showLaunchPromo ? (
        <div className="pack-card__price pack-card__price--promo">
          <span className="pack-card__price-was">{formatPlanPrice(plan, billingInterval)}</span>
          <p className="pack-card__price-now">
            <strong>{formatLaunchPromoCurrency(launchPrice, plan.currency)}</strong>
            <span>{formatPlanPriceSuffix(billingInterval)}</span>
          </p>
          <p className="pack-card__price-note muted">
            {t('plans.packCard.launchFirstYear')}
            {' · '}
            {t('plans.packCard.launchEnds', { date: endsDate })}
          </p>
        </div>
      ) : (
        <p className="pack-card__price">
          <strong>{formatPlanPrice(plan, billingInterval)}</strong>
          <span>{formatPlanPriceSuffix(billingInterval)}</span>
        </p>
      )}

      {billingInterval === 'annual' ? (
        showLaunchPromo && launchTotalPrice !== null ? (
          <p className="pack-card__annual-equiv muted">
            <span className="pack-card__price-was">
              {formatPlanTotalPrice(plan, 'annual')}
              {formatPlanPricePerYearSuffix()}
            </span>{' '}
            {formatLaunchPromoCurrency(launchTotalPrice, plan.currency)}
            {formatPlanPricePerYearSuffix()} ·{' '}
            {t('plans.packCard.launchFirstYear')}
          </p>
        ) : (
          <p className="pack-card__annual-equiv muted">{formatAnnualBillingNote(plan)}</p>
        )
      ) : null}

      {approvalRequired ? (
        <p className="pack-card__approval-note muted">{p.approvalNote}</p>
      ) : null}
      {manualFlow ? <p className="pack-card__approval-note muted">{p.manualFlowNote}</p> : null}

      <ul className="pack-card__features">
        {includedFeatures.map((feature) => {
          const premiumExtra = planId === 'club' && isCoachPremiumExclusiveFeature(feature)
          return (
            <li
              key={feature.id}
              className={
                premiumExtra
                  ? 'pack-card__feature pack-card__feature--yes pack-card__feature--premium-extra'
                  : 'pack-card__feature pack-card__feature--yes'
              }
            >
              <span className="pack-card__mark" aria-hidden="true">
                ✓
              </span>
              {comparisonFeatureLabel(feature)}
            </li>
          )
        })}
      </ul>

      <button
        type="button"
        className={
          approvalRequired
            ? 'btn btn--secondary btn--block'
            : plan.highlighted
              ? 'btn btn--gold btn--block'
              : 'btn btn--secondary btn--block'
        }
        onClick={() => onSelect(planId)}
      >
        {approvalRequired
          ? p.requestAccess
          : manualFlow
            ? t('plans.packCard.getPlan', { planName: plan.name })
            : t('plans.packCard.choosePlan', { planName: plan.name })}
      </button>

      {onOpenDetail ? (
        <button type="button" className="pack-card__detail-link" onClick={() => onOpenDetail(planId)}>
          {p.compareFullList}
        </button>
      ) : null}
    </article>
  )
}
