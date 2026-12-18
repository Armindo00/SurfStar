import { useState } from 'react'
import { useI18n } from '../i18n'
import { ConfirmDeleteModal } from '../components/ConfirmDeleteModal'
import { CustomTemplateEditor, normalizeEditorTemplate } from '../components/CustomTemplateEditor'
import { ScreenHeader } from '../components/ScreenHeader'
import { useToast } from '../components/ToastProvider'
import { useApp } from '../AppContext'
import { canUseCustomTraining, planUpgradeHint } from '../planUtils'
import { cloneCustomTemplate, createEmptyCustomTemplate } from '../customTrainingUtils'
import type { CustomTrainingTemplate } from '../types'

export function ManageCustomTemplates() {
  const { t } = useI18n()
  const {
    customTemplates,
    saveCustomTemplate,
    deleteCustomTemplate,
    duplicateCustomTemplate,
    coachPlanId,
    setView,
    leaveSideScreen,
  } = useApp()
  const { showToast } = useToast()

  const hasAccess = canUseCustomTraining(coachPlanId)

  const [editing, setEditing] = useState<CustomTrainingTemplate | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const startNew = () => {
    setEditing(createEmptyCustomTemplate(t('ui.customTemplates.defaultTemplateName')))
  }

  const startEdit = (template: CustomTrainingTemplate) => {
    setEditing(normalizeEditorTemplate(cloneCustomTemplate(template)))
  }

  if (!hasAccess) {
    return (
      <div className="ss-flow">
        <ScreenHeader title={t('nav.customTraining')} onBack={leaveSideScreen} />
        <div className="ss-card stats-panel">
          <h2 className="stats-panel__title">{t('ui.customTemplates.coachPremiumFeature')}</h2>
          <p className="muted">
            Build your own training templates — skill buttons, levels, success tracking, timer, and
            rules — exclusive to Coach Premium.
          </p>
          <p className="muted">{planUpgradeHint(coachPlanId, 'custom')}</p>
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={() => setView('subscription')}
          >
            Upgrade to Coach Premium
          </button>
        </div>
      </div>
    )
  }

  if (editing) {
    return (
      <div className="ss-flow">
        <ScreenHeader
          title={customTemplates.some((tpl) => tpl.id === editing.id) ? t('ui.customTemplates.editTemplate') : t('ui.customTemplates.newTemplate')}
          onBack={() => setEditing(null)}
        />
        <CustomTemplateEditor
          template={editing}
          onCancel={() => setEditing(null)}
          onSave={(template) => {
            saveCustomTemplate(template)
            setEditing(null)
            showToast(t('ui.customTemplates.templateSaved'), 'success')
          }}
        />
      </div>
    )
  }

  return (
    <div className="ss-flow">
      <ScreenHeader title={t('nav.customTraining')} onBack={leaveSideScreen} />

      <div className="ss-card spots-intro">
        <h2 className="page-title">{t('ui.customTemplates.yourTrainingFormats')}</h2>
        <p className="muted">{t('ui.customTemplates.yourTrainingFormatsHint')}</p>
        <button type="button" className="btn btn--primary btn--block" onClick={startNew}>
          {t('ui.customTemplates.createTemplate')}
        </button>
      </div>

      {customTemplates.length === 0 ? (
        <div className="ss-card">
          <p className="muted">{t('ui.customTemplates.noTemplatesYet')}</p>
        </div>
      ) : (
        <ul className="catalog-list">
          {customTemplates.map((template) => (
            <li key={template.id} className="catalog-list__item catalog-list__item--stack">
              <div className="catalog-list__main">
                <span className="catalog-list__icon" aria-hidden="true">
                  ⚙
                </span>
                <div>
                  <strong>
                    {template.name === 'My custom training'
                      ? t('ui.customTemplates.defaultTemplateName')
                      : template.name}
                  </strong>
                  <p className="muted catalog-list__sub">
                    {template.buttons.length === 1
                      ? t('ui.customTemplates.buttonsCount', { count: template.buttons.length })
                      : t('ui.customTemplates.buttonsCountPlural', { count: template.buttons.length })}
                    {template.timer.enabled
                      ? ` · ${t('ui.customTemplates.minTimer', { minutes: template.timer.durationMinutes })}`
                      : ''}
                    {template.useWaves
                      ? t('ui.customTemplates.wavesEnabled')
                      : t('ui.customTemplates.noWaves')}
                  </p>
                </div>
              </div>
              <div className="catalog-list__actions">
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => startEdit(template)}
                >
                  {t('common.edit')}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => {
                    duplicateCustomTemplate(template.id)
                    showToast(t('ui.customTemplates.templateDuplicated'), 'success')
                  }}
                >
                  {t('ui.customTemplates.duplicate')}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--small"
                  onClick={() => setDeleteId(template.id)}
                >
                  {t('common.delete')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {deleteId ? (
        <ConfirmDeleteModal
          title={t('ui.customTemplates.deleteTemplate')}
          message={t('ui.customTemplates.deleteTemplateMessage')}
          onConfirm={() => {
            deleteCustomTemplate(deleteId)
            setDeleteId(null)
            showToast(t('ui.customTemplates.templateRemoved'), 'success')
          }}
          onCancel={() => setDeleteId(null)}
        />
      ) : null}
    </div>
  )
}
