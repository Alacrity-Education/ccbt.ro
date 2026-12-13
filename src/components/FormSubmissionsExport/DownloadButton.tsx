'use client'

import type { UIFieldClientComponent } from 'payload'

import { Button, useConfig, useDocumentInfo } from '@payloadcms/ui'

import './index.scss'

/**
 * On a form's edit view: downloads that form's submissions as CSV
 * (src/endpoints/formSubmissionsCsv.ts). A plain link: the browser sends the
 * session cookie, and the file comes back as an attachment.
 *
 * Nothing while the form is being created — there is nothing to download yet.
 */
export const DownloadSubmissionsButton: UIFieldClientComponent = () => {
  const { id } = useDocumentInfo()
  const {
    config: {
      routes: { api },
    },
  } = useConfig()

  if (!id) return null

  return (
    <div className="submissions-export">
      <Button
        buttonStyle="secondary"
        el="anchor"
        margin={false}
        size="small"
        url={`${api}/forms/${id}/submissions-csv`}
      >
        Download submissions (CSV)
      </Button>
    </div>
  )
}
