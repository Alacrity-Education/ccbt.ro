import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { Plugin } from 'payload'
import type { UIField } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { slugField } from 'payload'
import { searchFields } from '@/search/fieldOverrides'
import { phoneBlock, selectOverride } from './formFields'
import { beforeSyncWithSearch } from '@/search/beforeSync'
import { formSubmissionsCsv } from '@/endpoints/formSubmissionsCsv'
import { payloadPluginCollectionsGlobalsWebhook } from '@alacrity-education/payload-plugin-collections-globals-webhook'
import type { WebhookDocumentContext } from '@alacrity-education/payload-plugin-collections-globals-webhook'

import { Page, Post } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { slugify } from '@/utilities/slugify'

// What the SEO plugin pre-fills the admin's Meta Title with: the document's own
// title and nothing else. generateMeta appends the site's name to whatever is
// here, so pre-filling it with the name as well printed it twice in every tab
// that used the generate button.
const generateTitle: GenerateTitle<Post | Page> = ({ doc }) => doc?.title ?? ''

// A draft save changes nothing on the live site, so only a published page or
// post rebuilds it.
const publishedOnly = ({ doc }: WebhookDocumentContext): boolean => doc._status === 'published'

// On a form's edit view: downloads its submissions as CSV. Presentational —
// no column, no migration.
const submissionsExportField: UIField = {
  name: 'submissionsExport',
  type: 'ui',
  admin: {
    position: 'sidebar',
    components: {
      Field: '@/components/FormSubmissionsExport/DownloadButton#DownloadSubmissionsButton',
    },
  },
}

const generateURL: GenerateURL<Post | Page> = ({ doc }) => {
  const url = getServerSideURL()

  return doc?.slug ? `${url}/${doc.slug}` : url
}

export const plugins: Plugin[] = [
  /**
   * Exposes the site's content over MCP, served at `/api/mcp`.
   *
   * The plugin adds a `payload-mcp-api-keys` collection: a client authenticates
   * with a key issued there, so access is granted per key rather than being open
   * to anyone who can reach the endpoint.
   *
   * What each collection allows is listed rather than switched on wholesale.
   * `users` is left out entirely — it is the auth collection, and nothing good
   * comes of handing it to a client. `forms` and `form-submissions` are read
   * only: submissions are people's messages, and a form's own shape is not
   * something to edit remotely.
   *
   * The experimental tools stay off. They write collection configs, the Payload
   * config and job definitions to disk, which is a different kind of access from
   * editing content.
   */
  mcpPlugin({
    collections: {
      pages: {
        description: 'Site pages, each assembled from layout blocks.',
        enabled: { create: true, delete: true, find: true, update: true },
      },
      posts: {
        description: 'News and articles.',
        enabled: { create: true, delete: true, find: true, update: true },
      },
      categories: {
        description: 'Categories used to group posts.',
        enabled: { create: true, delete: true, find: true, update: true },
      },
      media: {
        description: 'Uploaded images and files.',
        enabled: { create: false, delete: false, find: true, update: true },
      },
      forms: {
        description: 'Form definitions used by the form block.',
        enabled: { find: true },
      },
      'form-submissions': {
        description: 'Submitted form entries.',
        enabled: { find: true },
      },
    },
    globals: {
      header: {
        description: 'Header navigation.',
        enabled: { find: true, update: true },
      },
      footer: {
        description: 'Footer navigation.',
        enabled: { find: true, update: true },
      },
    },
  }),
  redirectsPlugin({
    collections: ['pages', 'posts'],
    overrides: {
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: 'You will need to rebuild the website when changing this field.',
              },
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
      phone: phoneBlock,
      select: selectOverride,
    },
    formOverrides: {
      // GET /api/forms/:id/submissions-csv, behind the download buttons.
      endpoints: [formSubmissionsCsv],
      fields: ({ defaultFields }) => {
        // A slug, so the static site can post to a name it can read rather
        // than to a numeric id it would have to look up at build time and
        // would silently point at the wrong form if one were ever recreated.
        // Same field the pages use, generated from the title.
        return [
          slugField({ slugify }),
          submissionsExportField,
          ...defaultFields,
        ].map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
    formSubmissionOverrides: {
      admin: {
        components: {
          // A download per form above the list (src/components/FormSubmissionsExport).
          beforeListTable: ['@/components/FormSubmissionsExport/ListExport#FormSubmissionsListExport'],
        },
      },
    },
  }),
  searchPlugin({
    collections: ['posts'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
  // Rebuilds the static site (ccbt.ro) after an admin save: the webhook is the
  // rebuild worker (cron-refresh-github, deployed for this repository), which
  // starts the "Static site" workflow. The same setup as new.alacrity.education.
  //
  // Always enabled, even without a URL: the plugin's admin component is in the
  // import map either way, and an unset URL shows "Webhook target is not
  // configured" on save instead of doing nothing silently.
  //
  // It fires only from the admin panel, once the save has committed. Scheduled
  // publishes, unpublishing and API writes do not fire it; the worker's hourly
  // rebuild picks those up.
  //
  // Listed: everything that can change the built output, not just what the
  // routes query directly. A swapped image or an edited form changes the pages
  // that show it without those pages being written to. Last in this list, so
  // the forms collection added by the form builder above exists by now.
  payloadPluginCollectionsGlobalsWebhook({
    url: process.env.PAYLOAD_WEBHOOK_URL,
    // Only pages and posts have drafts, so only they can be filtered to
    // published saves; the rest have no _status at all.
    collections: {
      pages: { filter: publishedOnly },
      posts: { filter: publishedOnly },
      categories: true,
      media: true,
      forms: true,
    },
    globals: {
      header: true,
      footer: true,
    },
  }),
]
