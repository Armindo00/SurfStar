import { useMemo } from 'react'
import { useI18n } from '../i18n'
import { EquipmentEvaluationCard } from './EquipmentEvaluationCard'
import { formatEquipmentSetupLabel, formatMaterialDate } from '../materialUtils'
import type { AthleteBoard, AthleteFin, CoachAthleteLink, EquipmentEvaluation } from '../types'

type Props = {
  athleteId: string
  evaluations: EquipmentEvaluation[]
  boards: AthleteBoard[]
  fins: AthleteFin[]
  athleteLinks: CoachAthleteLink[]
}

export function AthleteEquipmentReviewsList({
  athleteId,
  evaluations,
  boards,
  fins,
  athleteLinks,
}: Props) {
  const { t } = useI18n()
  const coachName = useMemo(() => {
    const map = new Map<string, string>()
    for (const link of athleteLinks) {
      if (link.coachName) map.set(link.coachId, link.coachName)
    }
    return (coachId: string) => map.get(coachId) ?? t('ui.organization.coach')
  }, [athleteLinks, t])

  const boardName = (id: string | null) =>
    (id ? boards.find((board) => board.id === id)?.name : null) ?? null

  const finName = (id: string | null) =>
    (id ? fins.find((fin) => fin.id === id)?.name : null) ?? null

  const myEvaluations = useMemo(
    () =>
      evaluations
        .filter((item) => item.athleteId === athleteId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [athleteId, evaluations],
  )

  if (myEvaluations.length === 0) {
    return (
      <div className="ss-card material-section">
        <p className="muted">{t('ui.material.noReviewsYet')}</p>
      </div>
    )
  }

  return (
    <div className="ss-card material-section">
      <h2 className="page-title">{t('ui.material.coachReviews')}</h2>
      <p className="muted stats-panel__sub">{t('ui.material.coachReviewsHint')}</p>
      <ul className="evaluation-history">
        {myEvaluations.map((item) => (
          <li key={item.id}>
            <EquipmentEvaluationCard
              setupLabel={formatEquipmentSetupLabel(
                boardName(item.boardId),
                finName(item.finId),
                t('ui.material.setupFallback'),
              )}
              dateLabel={formatMaterialDate(item.createdAt)}
              speed={item.speed}
              control={item.control}
              release={item.release}
              notes={item.notes}
              coachLabel={coachName(item.coachId)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
