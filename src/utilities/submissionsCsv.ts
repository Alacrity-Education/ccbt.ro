import type { Form, FormSubmission } from '@/payload-types'

/**
 * Turns a form's submissions into a CSV file for the people who read them:
 * one row per submission, one column per question, headed by the question as
 * the form asks it.
 *
 * Shaped for Excel on a Romanian computer, which is where these files get
 * opened:
 *
 *   - `;` between columns. Excel splits a CSV on the list separator of the
 *     computer's regional format, and the Romanian one is `;` (the comma is
 *     the decimal mark). With `,` the whole file lands in one column.
 *   - A byte order mark first, or Excel reads the UTF-8 as ANSI and every
 *     ă, î, ș, ț comes out mangled.
 *   - Every cell quoted, so a comma, semicolon or line break in an answer
 *     never splits it.
 *
 * And one thing for safety: the answers are typed by the public. A cell that
 * starts with `=`, `+`, `-` or `@` is a formula to a spreadsheet, and a
 * formula can fetch URLs or run commands on the computer that opens the file.
 * Such an answer is written with a leading apostrophe, which makes it text.
 * Phone numbers and dates (`+40 740 123 456`, `-`) are left alone: with
 * nothing but digits and punctuation they cannot call anything.
 */

export const CSV_SEPARATOR = ';'

type FormField = NonNullable<Form['fields']>[number]
type Submission = Pick<FormSubmission, 'createdAt' | 'submissionData'>

const FORMULA_START = /^[=+\-@\t\r]/
const PLAIN_NUMBER = /^[+-]?[\d\s()./-]+$/

/** One cell, neutralised and quoted. */
export const csvCell = (value: string): string => {
  const safe = FORMULA_START.test(value) && !PLAIN_NUMBER.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

/** The whole file: rows of plain strings in, CSV text out. */
export const toCsv = (rows: string[][]): string =>
  '﻿' + rows.map((row) => row.map(csvCell).join(CSV_SEPARATOR)).join('\r\n') + '\r\n'

/**
 * A question's label as a column heading: the consent checkboxes link to the
 * privacy policy in markdown, and the heading wants the words, not the link.
 */
export const plainLabel = (label: string | null | undefined, fallback: string): string => {
  const text = (label ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return text || fallback
}

const dateParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Bucharest',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const bucharest = (iso: string) => {
  const parts = Object.fromEntries(
    dateParts.formatToParts(new Date(iso)).map((part) => [part.type, part.value]),
  )
  return parts as Record<'year' | 'month' | 'day' | 'hour' | 'minute', string>
}

/** `13.12.2026 20:39`, on the centre's clock whatever the server's is. */
export const submittedAt = (iso: string): string => {
  const p = bucharest(iso)
  return `${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute}`
}

/** `2026-12-13`, for the file name. */
export const fileDate = (iso: string): string => {
  const p = bucharest(iso)
  return `${p.year}-${p.month}-${p.day}`
}

/** The fields that collect an answer: everything with a name but the text blocks. */
const questions = (form: Pick<Form, 'fields'>) =>
  (form.fields ?? []).filter(
    (field): field is Exclude<FormField, { blockType: 'message' }> =>
      field.blockType !== 'message' && 'name' in field && Boolean(field.name),
  )

/** An answer as a person reads it. */
const readable = (field: FormField | undefined, value: string): string => {
  if (!field) return value
  if (field.blockType === 'checkbox') return value === 'true' ? 'Da' : 'Nu'
  if (field.blockType === 'select' && field.options?.length) {
    // Stored as the option's value; shown as its label. Several answers
    // arrive joined with ", ", the way the form block joins them.
    const label = new Map(field.options.map((option) => [option.value, option.label]))
    if (label.has(value)) return label.get(value) ?? value
    const parts = value.split(', ')
    if (parts.every((part) => label.has(part))) return parts.map((part) => label.get(part)).join(', ')
  }
  return value
}

/**
 * Header and rows for one form.
 *
 * Columns follow the form as it is now. An answer to a question since removed
 * or renamed is not dropped: it gets a column of its own at the end, headed by
 * the name it was stored under.
 */
export const submissionRows = (
  form: Pick<Form, 'fields'>,
  submissions: Submission[],
): string[][] => {
  const fields = questions(form)
  const byName = new Map(fields.map((field) => [field.name, field]))

  const names = fields.map((field) => field.name)
  for (const submission of submissions) {
    for (const answer of submission.submissionData ?? []) {
      if (!names.includes(answer.field)) names.push(answer.field)
    }
  }

  const header = [
    'Data trimiterii',
    ...names.map((name) => {
      const field = byName.get(name)
      return plainLabel(field && 'label' in field ? field.label : null, name)
    }),
  ]

  const rows = submissions.map((submission) => {
    const answers = new Map((submission.submissionData ?? []).map((a) => [a.field, a.value]))
    return [
      submittedAt(submission.createdAt),
      ...names.map((name) =>
        answers.has(name) ? readable(byName.get(name), answers.get(name) ?? '') : '',
      ),
    ]
  })

  return [header, ...rows]
}
