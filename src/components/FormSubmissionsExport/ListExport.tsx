import type { BeforeListTableServerProps } from 'payload'

import { Button } from '@payloadcms/ui'

import './index.scss'

/**
 * Above the Form Submissions list: one download per form, with how many
 * submissions it has. Submissions are exported per form because each form
 * asks different questions, and those are the file's columns.
 *
 * Reads as the signed-in user, with access control on, like the endpoint the
 * buttons point at (src/endpoints/formSubmissionsCsv.ts).
 */
export const FormSubmissionsListExport = async ({ payload, user }: BeforeListTableServerProps) => {
  if (!user) return null

  const { docs: forms } = await payload.find({
    collection: 'forms',
    depth: 0,
    pagination: false,
    sort: 'title',
    select: { title: true },
    overrideAccess: false,
    user,
  })

  if (!forms.length) return null

  const counts = await Promise.all(
    forms.map((form) =>
      payload.count({
        collection: 'form-submissions',
        where: { form: { equals: form.id } },
        overrideAccess: false,
        user,
      }),
    ),
  )

  const api = payload.config.routes.api

  return (
    <div className="submissions-export submissions-export--list">
      <span className="submissions-export__label">Download as CSV:</span>
      {forms.map((form, i) => (
        <Button
          buttonStyle="secondary"
          el="anchor"
          key={form.id}
          margin={false}
          size="small"
          url={`${api}/forms/${form.id}/submissions-csv`}
        >
          {`${form.title} (${counts[i].totalDocs})`}
        </Button>
      ))}
    </div>
  )
}
