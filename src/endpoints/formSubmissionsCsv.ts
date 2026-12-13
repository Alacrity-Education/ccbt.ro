import type { Endpoint } from 'payload'

import { fileDate, submissionRows, toCsv } from '@/utilities/submissionsCsv'

/**
 * GET /api/forms/:id/submissions-csv: every submission of one form, as a CSV
 * download. Behind the "Download" buttons on the form and on the Form
 * Submissions list (src/components/FormSubmissionsExport).
 *
 * The submissions are people's names, phone numbers and messages, so this
 * reads them as the signed-in user and with access control on, and refuses
 * anyone not signed in. A browser opening the link sends the admin's session
 * cookie, which is what makes a plain link work as the button.
 */
export const formSubmissionsCsv: Endpoint = {
  path: '/:id/submissions-csv',
  method: 'get',
  handler: async (req) => {
    const { payload, user } = req
    if (!user) {
      return Response.json({ errors: [{ message: 'Unauthorized' }] }, { status: 401 })
    }

    const id = String(req.routeParams?.id ?? '')

    // Throws NotFound (404) for a form that does not exist or this user may
    // not read; Payload turns that into the response.
    const form = await payload.findByID({
      collection: 'forms',
      id,
      depth: 0,
      overrideAccess: false,
      user,
      req,
    })

    const { docs } = await payload.find({
      collection: 'form-submissions',
      where: { form: { equals: form.id } },
      sort: 'createdAt',
      depth: 0,
      pagination: false,
      select: { createdAt: true, submissionData: true },
      overrideAccess: false,
      user,
      req,
    })

    const csv = toCsv(submissionRows(form, docs))
    const name = `raspunsuri-${form.slug || form.id}-${fileDate(new Date().toISOString())}.csv`

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${name.replace(/[^\w.-]/g, '_')}"`,
        // Personal data: never kept by a browser or proxy cache.
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  },
}
