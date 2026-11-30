import React from 'react'

import type { Page } from '@/payload-types'

import { Hero, type HeroImpact } from './Home'
import type { HeroColor, HeroOverlay } from './heroColor'
import { SlidingHero } from '@/heros/SlidingHero'

// Stored enum value → impact level. See src/heros/config.ts for the mapping:
// homeHero = High Impact, highImpactHero = Medium Impact, lowImpact = Low Impact.
const IMPACT: Record<string, HeroImpact> = {
  homeHero: 'high',
  highImpactHero: 'medium',
  lowImpact: 'low',
}

type RenderHeroProps = Page['hero'] & {
  /** What the page is called, for its h1 when the hero does not print one. */
  pageTitle?: string | null
}

export const RenderHero: React.FC<RenderHeroProps> = ({ pageTitle, ...props }) => {
  const { type } = props || {}

  // Every page gets exactly one h1, and this is the one place that knows
  // whether the hero prints it: the image heroes do, when they have a title.
  // The slider does not — its slides are headed h2, since ten slides each
  // claiming to be the page's title is what a screen reader used to announce —
  // and a page with no hero has none at all. Those get the page's name as an
  // h1 that is read out but not drawn, so the outline starts where it should
  // without changing a layout the editors designed around.
  const heroPrintsH1 = Boolean(type && IMPACT[type] && props.title)
  const hiddenH1 =
    !heroPrintsH1 && pageTitle ? <h1 className="sr-only">{pageTitle}</h1> : null

  if (!type || type === 'none') return hiddenH1

  const selected = (props as { bgColor?: HeroOverlay | null }).bgColor ?? null

  // High Impact & Sliding are gradient heroes over media with light text — they
  // need a dark surface, so "base" is not a valid choice and falls back to purple.
  // "none" is the one exception: it is a decision to draw no overlay, not an
  // unset value, so it passes through rather than being filled in.
  const gradientColor: HeroOverlay =
    selected === 'none' ? 'none' : selected && selected !== 'base' ? selected : 'purple'

  let hero: React.ReactNode = null

  if (type === 'slidingHero') {
    hero = <SlidingHero {...props} color={gradientColor} />
  } else {
    const impact = IMPACT[type]
    if (!impact) return null

    // High impact uses the gradient color; medium/low use their own bgColor (base
    // ok). Those two paint the colour as their surface rather than over media,
    // so "none" would leave them with no background at all — they read it as the
    // neutral base instead.
    const color: HeroOverlay =
      impact === 'high'
        ? gradientColor
        : selected && selected !== 'none'
          ? (selected as HeroColor)
          : 'base'

    hero = <Hero {...props} impact={impact} color={color} />
  }

  return (
    <>
      {hiddenH1}
      {hero}
      {/* Purple transition strip between the hero and the sections below.
          Raised deliberately: the first motif run starts one strip-height above
          the blocks, so without this the ribbon would be drawn across the strip
          rather than disappearing behind it (see components/PageMotif). */}
      <div className="relative z-10 h-10 w-full bg-primary" />
    </>
  )
}
