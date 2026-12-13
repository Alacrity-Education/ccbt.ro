// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'

import { formSubmissionsCsv } from '@/endpoints/formSubmissionsCsv'
import { csvCell, plainLabel, submissionRows, submittedAt, toCsv } from '@/utilities/submissionsCsv'

/**
 * The CSV export of form submissions: what the file says, and that a
 * spreadsheet opening it cannot be made to run anything a stranger typed.
 */

const form = {
  id: 1,
  slug: 'voluntariat',
  fields: [
    { blockType: 'message', message: null },
    { blockType: 'text', name: 'nume', label: 'Nume și prenume' },
    { blockType: 'text', name: 'phone', label: 'Telefon' },
    {
      blockType: 'select',
      name: 'sursa',
      label: 'Cum ai aflat?',
      options: [
        { value: 'fb', label: 'Facebook' },
        { value: 'ig', label: 'Instagram' },
      ],
    },
    {
      blockType: 'checkbox',
      name: 'gdpr',
      label: 'Sunt de acord cu [Politica de confidențialitate](/protectia-datelor).',
    },
  ],
} as never

const submission = (createdAt: string, data: Record<string, string>) => ({
  createdAt,
  submissionData: Object.entries(data).map(([field, value]) => ({ field, value })),
})

describe('csvCell', () => {
  it('quotes every cell and doubles quotes inside', () => {
    expect(csvCell('Ana')).toBe('"Ana"')
    expect(csvCell('a "b"; c\nd')).toBe('"a ""b""; c\nd"')
  })

  it('turns a formula into text', () => {
    expect(csvCell('=HYPERLINK("http://x","y")')).toBe('"\'=HYPERLINK(""http://x"",""y"")"')
    expect(csvCell('@SUM(A1)')).toBe('"\'@SUM(A1)"')
    expect(csvCell('+cmd|calc')).toBe('"\'+cmd|calc"')
    expect(csvCell('-1+A1')).toBe('"\'-1+A1"')
  })

  it('leaves phone numbers and plain numbers alone', () => {
    expect(csvCell('+40 740 123 456')).toBe('"+40 740 123 456"')
    expect(csvCell('-')).toBe('"-"')
    expect(csvCell('0740123456')).toBe('"0740123456"')
  })
})

describe('toCsv', () => {
  it('starts with a byte order mark, separates with ; and ends lines with CRLF', () => {
    expect(toCsv([['a', 'b'], ['ă', 'ț']])).toBe('﻿"a";"b"\r\n"ă";"ț"\r\n')
  })
})

describe('plainLabel', () => {
  it('keeps the words of a markdown link', () => {
    expect(plainLabel('Sunt de acord cu [Politica](/p).  ', 'x')).toBe('Sunt de acord cu Politica.')
  })

  it('falls back to the field name', () => {
    expect(plainLabel('', 'phone')).toBe('phone')
    expect(plainLabel(null, 'phone')).toBe('phone')
  })
})

describe('submittedAt', () => {
  it("is on Bucharest's clock, winter and summer", () => {
    expect(submittedAt('2026-12-13T22:30:00.000Z')).toBe('14.12.2026 00:30')
    expect(submittedAt('2026-07-01T21:15:00.000Z')).toBe('02.07.2026 00:15')
  })
})

describe('submissionRows', () => {
  it('one column per question, labelled, in form order; text blocks skipped', () => {
    const [header] = submissionRows(form, [])
    expect(header).toEqual([
      'Data trimiterii',
      'Nume și prenume',
      'Telefon',
      'Cum ai aflat?',
      'Sunt de acord cu Politica de confidențialitate.',
    ])
  })

  it('answers as people read them: Da/Nu, option labels', () => {
    const rows = submissionRows(form, [
      submission('2026-12-13T10:00:00.000Z', {
        nume: 'Ana Pop',
        phone: '0740 123 456',
        sursa: 'fb, ig',
        gdpr: 'true',
      }),
      submission('2026-12-13T11:00:00.000Z', { nume: 'Ion', phone: '', sursa: 'ig', gdpr: 'false' }),
    ])
    expect(rows[1]).toEqual(['13.12.2026 12:00', 'Ana Pop', '0740 123 456', 'Facebook, Instagram', 'Da'])
    expect(rows[2]).toEqual(['13.12.2026 13:00', 'Ion', '', 'Instagram', 'Nu'])
  })

  it('keeps answers to questions since removed, in a column of their own', () => {
    const rows = submissionRows(form, [
      submission('2026-12-13T10:00:00.000Z', { nume: 'Ana', varsta: '17' }),
    ])
    expect(rows[0].at(-1)).toBe('varsta')
    expect(rows[1]).toEqual(['13.12.2026 12:00', 'Ana', '', '', '', '17'])
  })
})

describe('GET /api/forms/:id/submissions-csv', () => {
  const user = { id: 7, collection: 'users' }

  const request = (withUser: boolean) => {
    const payload = {
      findByID: vi.fn(async () => form),
      find: vi.fn(async () => ({
        docs: [submission('2026-12-13T10:00:00.000Z', { nume: '=1+1', gdpr: 'true' })],
      })),
    }
    const req = { payload, user: withUser ? user : null, routeParams: { id: '1' } }
    return { req, payload }
  }

  it('refuses anyone not signed in, without reading anything', async () => {
    const { req, payload } = request(false)
    const res = await formSubmissionsCsv.handler(req as never)
    expect(res.status).toBe(401)
    expect(payload.findByID).not.toHaveBeenCalled()
    expect(payload.find).not.toHaveBeenCalled()
  })

  it('reads as the user, with access control on', async () => {
    const { req, payload } = request(true)
    await formSubmissionsCsv.handler(req as never)
    expect(payload.findByID).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'forms', id: '1', overrideAccess: false, user }),
    )
    expect(payload.find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'form-submissions',
        where: { form: { equals: 1 } },
        overrideAccess: false,
        user,
      }),
    )
  })

  it('answers with an uncached CSV attachment', async () => {
    const { req } = request(true)
    const res = await formSubmissionsCsv.handler(req as never)
    expect(res.headers.get('content-type')).toBe('text/csv; charset=utf-8')
    expect(res.headers.get('content-disposition')).toMatch(
      /^attachment; filename="raspunsuri-voluntariat-\d{4}-\d{2}-\d{2}\.csv"$/,
    )
    expect(res.headers.get('cache-control')).toBe('no-store')
    // Raw bytes: text() would decode the byte order mark away.
    const bytes = new Uint8Array(await res.arrayBuffer())
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
    const body = new TextDecoder().decode(bytes)
    expect(body.startsWith('"Data trimiterii";"Nume și prenume"')).toBe(true)
    expect(body).toContain('"\'=1+1"')
  })
})
