import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import { type RequiredDataFromCollectionSlug } from 'payload'
import React, { cache } from 'react'
import { homeStatic } from '@/endpoints/seed/home-static'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { generateMeta } from '@/utilities/generateMeta'
import { INSTITUTION_NAME } from '@/utilities/siteMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { staticParams } from '@/utilities/buildTimeParams'
import { getReader, isDraftMode } from '@/utilities/frontendData'
export const revalidate = 120 // revalidate at most every hour
export async function generateStaticParams() {
  return staticParams(async () => {
    const payload = await getReader()
    const pages = await payload.find({
      collection: 'pages',
      draft: false,
      limit: 1000,
      overrideAccess: false,
      pagination: false,
      select: {
        slug: true,
      },
    })

    return pages.docs
      .filter((doc) => doc.slug !== 'home')
      .map(({ slug }) => ({ slug }))
  }, { slug: 'no-pages' })
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const draft = await isDraftMode()
  const { slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/' + decodedSlug
  let page: RequiredDataFromCollectionSlug<'pages'> | null

  page = await queryPageBySlug({
    slug: decodedSlug,
  })

  // Remove this code once your website is seeded
  if (!page && slug === 'home') {
    page = homeStatic
  }

  if (!page) {
    return <PayloadRedirects url={url} />
  }

  const { hero, layout } = page

  return (
    <article className="pt-20">
      <PageClient />
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <RenderHero
        {...hero}
        // The page's own title, not the hero's: a hero keeps its title field
        // when switched to a type that does not show it, and that leftover is
        // what a screen reader would announce. The home page's record is
        // called "home"; the page is the institution.
        pageTitle={page.slug === 'home' ? INSTITUTION_NAME : page.title}
      />

      {/* The ribbons are drawn per run of blocks that show them, inside
          RenderBlocks, which is the only place that knows which blocks those
          are. This box just establishes the stacking context they sit behind.

          No bottom padding: it existed to give the ribbon room to reach the
          footer, which it now does by overhanging its own run. Left on, it was
          a second block-margin of dead white between the last block and the
          footer, and the last block's margin already spaces the two the same
          as any other pair. */}
      <div className="relative isolate" data-motif-lane>
        <RenderBlocks blocks={layout ?? []} />
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = 'home' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const page = await queryPageBySlug({
    slug: decodedSlug,
  })

  return generateMeta({ doc: page })
}

const queryPageBySlug = cache(async ({ slug }: { slug: string }) => {
  const draft = await isDraftMode()

  const payload = await getReader()

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
