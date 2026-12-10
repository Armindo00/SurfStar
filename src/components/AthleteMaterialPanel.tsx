import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../i18n'
import { EquipmentRatingChart } from './EquipmentRatingChart'
import { useApp } from '../AppContext'
import { formatBoardSpecs, formatEquipmentSetupLabel, formatMaterialDate } from '../materialUtils'

type Props = {
  athleteId: string
}

export function AthleteMaterialPanel({ athleteId }: Props) {
  const { t } = useI18n()
  const {
    athleteBoards,
    athleteFins,
    equipmentEvaluations,
    refreshAthleteEquipment,
    saveEquipmentEvaluation,
  } = useApp()

  const [boardId, setBoardId] = useState('')
  const [finId, setFinId] = useState('')
  const [speed, setSpeed] = useState(7)
  const [control, setControl] = useState(7)
  const [release, setRelease] = useState(7)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void refreshAthleteEquipment(athleteId).finally(() => {
      if (!cancelled) setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [athleteId, refreshAthleteEquipment])

  const boards = useMemo(
    () => athleteBoards.filter((board) => board.athleteId === athleteId),
    [athleteBoards, athleteId],
  )

  const fins = useMemo(
    () => athleteFins.filter((fin) => fin.athleteId === athleteId),
    [athleteFins, athleteId],
  )

  const evaluationsForAthlete = useMemo(
    () =>
      equipmentEvaluations
        .filter((item) => item.athleteId === athleteId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [athleteId, equipmentEvaluations],
  )

  const boardName = (id: string | null) =>
    (id ? boards.find((board) => board.id === id)?.name : null) ?? null

  const finName = (id: string | null) =>
    (id ? fins.find((fin) => fin.id === id)?.name : null) ?? null

  const submitEvaluation = async () => {
    setError('')
    if (!boardId || !finId) {
      setError(t('ui.material.needBoardAndFins'))
      return
    }
    setBusy(true)
    try {
      const result = await saveEquipmentEvaluation({
        athleteId,
        boardId,
        finId,
        speed,
        control,
        release,
        notes: notes.trim() || null,
      })
      if (!result.ok) {
        setError(result.error)
        return
      }
      setNotes('')
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="ss-card stats-panel analytics-empty-period">
        <p className="muted">{t('ui.material.loadingEquipment')}</p>
      </div>
    )
  }

  return (
    <div className="athlete-material-panel">
      <div className="ss-card stats-panel athlete-material-panel__intro">
        <h2 className="stats-panel__title">{t('ui.material.equipmentManagement')}</h2>
        <p className="muted stats-panel__sub">{t('ui.material.coachPanelIntro')}</p>
      </div>

      <div className="ss-card material-section">
        <h2 className="page-title">{t('ui.material.boardQuiver')}</h2>
        {boards.length === 0 ? (
          <p className="muted">{t('ui.material.noBoardsAthlete')}</p>
        ) : (
          <ul className="material-list">
            {boards.map((board) => (
              <li key={board.id} className="material-list__item">
                <div>
                  <strong>{board.name}</strong>
                  <p className="muted">{formatBoardSpecs(board) || t('ui.material.noDimensions')}</p>
                  {board.notes ? <p className="material-list__notes">{board.notes}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="ss-card material-section">
        <h2 className="page-title">{t('ui.material.fins')}</h2>
        {fins.length === 0 ? (
          <p className="muted">{t('ui.material.noFinsAthlete')}</p>
        ) : (
          <ul className="material-list">
            {fins.map((fin) => (
              <li key={fin.id} className="material-list__item">
                <div>
                  <strong>{fin.name}</strong>
                  <p className="muted">
                    {[fin.template, fin.size].filter(Boolean).join(' · ') || t('ui.material.noDimensions')}
                  </p>
                  {fin.notes ? <p className="material-list__notes">{fin.notes}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="ss-card material-section">
        <h2 className="page-title">{t('ui.material.rateEquipment')}</h2>
        <p className="muted">{t('ui.material.rateEquipmentHint')}</p>

        <div className="material-form-grid">
          <label className="field field--pro">
            <span>{t('ui.material.selectBoard')}</span>
            <select value={boardId} onChange={(e) => setBoardId(e.target.value)}>
              <option value="">{t('ui.material.selectBoardPlaceholder')}</option>
              {boards.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field field--pro">
            <span>{t('ui.material.selectFins')}</span>
            <select value={finId} onChange={(e) => setFinId(e.target.value)}>
              <option value="">{t('ui.material.selectFinsPlaceholder')}</option>
              {fins.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <EquipmentRatingChart speed={speed} control={control} release={release} />

        <div className="rating-sliders">
          {(
            [
              [t('ui.material.speed'), speed, setSpeed],
              [t('ui.material.control'), control, setControl],
              [t('ui.material.release'), release, setRelease],
            ] as const
          ).map(([label, value, setter]) => (
            <label key={label} className="field field--pro rating-slider">
              <span>
                {label}: <strong>{value}</strong>
              </span>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={value}
                onChange={(e) => setter(Number(e.target.value))}
              />
            </label>
          ))}
        </div>

        <label className="field field--pro">
          <span>{t('ui.material.writtenNotes')}</span>
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>

        {error ? <p className="login-error">{error}</p> : null}
        <button
          type="button"
          className="btn btn--primary btn--block"
          disabled={busy}
          onClick={() => void submitEvaluation()}
        >
          {t('ui.material.saveEvaluation')}
        </button>
      </div>

      {evaluationsForAthlete.length > 0 ? (
        <div className="ss-card material-section">
          <h2 className="page-title">{t('ui.material.pastEvaluations')}</h2>
          <ul className="evaluation-history">
            {evaluationsForAthlete.map((item) => (
              <li key={item.id} className="evaluation-history__item">
                <div className="evaluation-history__head">
                  <strong>
                    {formatEquipmentSetupLabel(
                      boardName(item.boardId),
                      finName(item.finId),
                      t('ui.material.setupFallback'),
                    )}
                  </strong>
                  <span className="muted">{formatMaterialDate(item.createdAt)}</span>
                </div>
                <EquipmentRatingChart speed={item.speed} control={item.control} release={item.release} />
                {item.notes ? <p className="material-list__notes">{item.notes}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
