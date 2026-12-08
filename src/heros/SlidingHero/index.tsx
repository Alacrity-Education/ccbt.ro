"use client";
import React, { useEffect, useRef, useState } from "react";
import type { Page } from "@/payload-types";
import { CMSLink } from "@/components/Link";
import { resolveColor, type HeroOverlay } from "@/heros/heroColor";
import { HeroScrim } from "@/heros/HeroScrim";
import { HeroBackdrop } from "@/heros/HeroBackdrop";
import { heroAlignment, type HeroAlign } from "@/heros/heroAlign";
import { cn } from "@/utilities/ui";

type pageType = Page["hero"];

type NonNullable<T> = Exclude<T, null | undefined>; // Remove null and undefined from T

type Unpacked<T> = T extends (infer U)[] ? U : T;
type slidesType = pageType["slides"];
type slideType = NonNullable<Unpacked<slidesType>>;

type SlideControls = {
  slides: slidesType;
  visibleSlide: number;
  setVisibleSlide: (index: number) => void;
  timeout?: number | null;
};

export const SlidingHero: React.FC<Page["hero"] & { color?: HeroOverlay }> = ({
  slides,
  timeout,
  color = "purple",
  align,
}) => {
  const [visibleSlide, setVisibleSlide] = useState<number>(0);
  const sliderLength = slides?.length || 0;

  useEffect(() => {
    if (sliderLength === 0) return;

    const intervalId = setInterval(() => {
      setVisibleSlide((prev) => {
        return (prev + 1) % sliderLength;
      });
    }, timeout || 4000);

    return () => clearInterval(intervalId);
  }, [sliderLength, timeout, visibleSlide]);

  if (!sliderLength) {
    return null;
  }

  const len = slides?.length || 0;

  // 1. Calculate the neighbors accurately, handling the loop (wrap-around)
  const nextIndex = (visibleSlide + 1) % len;
  const prevIndex = (visibleSlide - 1 + len) % len;

  return (
    <div className="relative isolate flex h-[80svh] min-h-[30rem] w-full overflow-hidden text-white -mt-10 ">
      {slides?.map((slide, index) => {
        // 2. Determine the state of this specific slide
        const isCurrent = index === visibleSlide;
        const isNext = index === nextIndex;
        const isPrev = index === prevIndex;

        // 3. Determine Position
        // If it's Previous, send it Left (-100%).
        // If it's Next (or any other future slide), send it Right (100%).
        // If it's Current, center it (0).
        let leftPosition = "100%";
        if (isCurrent) leftPosition = "0";
        else if (isPrev) leftPosition = "-100%";

        // 4. Determine Opacity
        // Only show the active loop members. Hide the rest to prevent glitches.
        const isVisible = isCurrent || isNext || isPrev;

        return (
          <div
            key={index}
            className={`absolute inset-0 h-full w-full transition-all duration-500 ease-in-out`}
            style={{
              left: leftPosition,
              opacity: isVisible ? 1 : 0,
              // Optimization: Remove pointer events from hidden slides so you can't click links on them
              pointerEvents: isCurrent ? "auto" : "none",
              zIndex: isCurrent ? "10" : "0",
            }}
          >
            <Slide
              slide={slide}
              fallbackColor={color}
              align={align}
              // The first slide is what the page paints on load, so it is the
              // LCP image and must not be deferred. The rest can wait.
              priority={index === 0}
              // The one on screen and the one coming next are fetched now;
              // the rest wait their turn. Without this the next slide sat
              // off to the side of the clipped frame, where lazy loading never
              // starts it, and only began to download as it slid in.
              eager={isCurrent || isNext}
            />
          </div>
        );
      })}

      {/* Slide indicators — a single overlay pinned to the bottom of the hero. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-10 z-30 sm:bottom-14">
        <div className="container mx-auto">
          <SlideIndicators
            slides={slides}
            visibleSlide={visibleSlide}
            setVisibleSlide={setVisibleSlide}
            timeout={timeout}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Whether the image inside `ref` has finished loading — or failed, or there is
 * none — so the slide can stop showing its loading state.
 *
 * Read from the element rather than from an `onLoad` prop: the page is
 * rendered on the server, and the first image often finishes before React has
 * hydrated, in which case its load event has already fired and a handler
 * attached afterwards would wait for ever. `complete` covers that case; the
 * listeners cover the slides still on their way.
 */
const useImageLoaded = (ref: React.RefObject<HTMLElement | null>) => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = ref.current?.querySelector("img");
    if (!img || img.complete) {
      setLoaded(true);
      return;
    }

    const done = () => setLoaded(true);
    img.addEventListener("load", done);
    img.addEventListener("error", done);
    return () => {
      img.removeEventListener("load", done);
      img.removeEventListener("error", done);
    };
  }, [ref]);

  return loaded;
};

const Slide = ({
  slide,
  fallbackColor,
  align,
  priority = false,
  eager = false,
}: {
  slide: slideType;
  fallbackColor: HeroOverlay;
  align?: HeroAlign | null;
  priority?: boolean;
  eager?: boolean;
}) => {
  const { media, mediaMobile, objectFit, title, subtitle, cta } = slide;
  // Each slide sets its own gradient color; fall back to the hero-level color.
  const { bg, dark } = resolveColor(
    (slide.color as HeroOverlay) ?? fallbackColor,
  );
  // One choice for the whole hero rather than one per slide: the slides sit in
  // the same frame and cross-fade through each other, so copy that jumped side
  // between them would read as the layout breaking rather than as a decision.
  const { column, line } = heroAlignment(align);
  const backdropRef = useRef<HTMLDivElement>(null);
  const loaded = useImageLoaded(backdropRef);

  return (
    <div
      // Low in the frame, matching the home hero. The bottom padding also clears
      // the slide indicators, which are pinned at bottom-10 / sm:bottom-14.
      className={`relative flex h-full items-end overflow-hidden ${dark ? "text-white" : "text-base-content"}`}
      data-theme={dark ? "dark" : undefined}
    >
      <div className="font-base relative z-20 container mx-auto pt-24 pb-24 sm:pb-28">
        <div className={cn("max-w-4xl", column)}>
          {title && (
            <h2
              className={cn(
                "mb-5 max-w-[15ch] text-4xl leading-[0.98] font-semibold tracking-tight text-balance sm:text-5xl md:text-7xl md:leading-[0.95]",
                line,
              )}
            >
              {title}
            </h2>
          )}
          {subtitle && (
            <p
              className={cn(
                "mb-6 max-w-2xl text-lg text-balance sm:text-xl md:text-2xl xl:text-3xl",
                line,
              )}
            >
              {subtitle}
            </p>
          )}
          {cta && cta.enable && cta.link && (
            <CMSLink
              {...cta.link}
              size="lg"
              appearance={
                // The CMS appearance field defaults to "default" (never null), so a
                // plain `?? "secondary"` never fires. Treat unset/"default" as coral
                // here while still honouring an explicit colour choice.
                !cta.link.appearance || cta.link.appearance === "default"
                  ? "secondary"
                  : cta.link.appearance
              }
              className="mt-2"
            />
          )}
        </div>
      </div>

      {/* Static, and no longer drifting — see the note in heros/Home. The slide
          already moves; the image panning inside it as well was what made the
          edges show. */}
      {/* Scrim after the image — see the note in heros/Home. */}
      {/* The hero's own colour sits under the image. With `cover` the image hides
          it; with `contain` the image is letterboxed, and this is what the bars
          are filled with — otherwise they fall through to the page's white. */}
      <div
        ref={backdropRef}
        className="absolute inset-0 z-0 select-none"
        style={{ backgroundColor: bg }}
      >
        {/* The loading state, while the slide's image is on its way: a
            spinner on the slide's own colour, with the copy already in place
            above it.

            It sits under the image, not over it, which is what makes it safe
            to render on the server. The page arrives with the spinner in it,
            and the first image usually finishes before the script that would
            take the spinner away has run; drawn on top, it would spin over a
            picture that was already there. Underneath, the image simply
            covers it the moment it paints. Removing it on load is then only
            housekeeping — and what keeps it from showing through an image
            that is letterboxed or has transparent parts.

            Not a <Suspense> fallback: an image never suspends, so a boundary
            around the slide has nothing to wait for and never shows its
            fallback — which is how the one that was here behaved. */}
        {/* A slide with no overlay has no colour of its own — `bg` is unset
            and the frame is see-through to the white page — yet its copy is
            set in white for the image it expects. Until that image arrives
            the frame borrows the brand purple, or the spinner and the title
            would both be white on white. */}
        {!loaded && (
          <div
            aria-hidden
            className={cn(
              "absolute inset-0 flex items-center justify-center",
              !bg && "bg-primary",
            )}
          >
            <span className="loading loading-spinner loading-xl opacity-70" />
          </div>
        )}
        <HeroBackdrop
          desktop={media}
          mobile={mediaMobile}
          priority={priority}
          eager={eager}
          objectFit={objectFit}
          className="absolute inset-0 h-full w-full"
          imgClassName="object-center"
        />
        <HeroScrim color={bg} />
      </div>
    </div>
  );
};

const SlideIndicators = ({
  slides,
  visibleSlide,
  setVisibleSlide,
  timeout,
}: SlideControls) => {
  return (
    <div className="pointer-events-auto flex w-max flex-row gap-2 sm:gap-3">
      {slides?.map((slide, index) => {
        const isCurrent = index === visibleSlide;
        const slideTimeout = timeout || 4000;

        return (
          <div
            key={"index_slide" + index}
            onClick={() => setVisibleSlide(index)}
            // The container acts as the track. Sized in classes rather than
            // inline styles so the phone can have its own: at the desktop size
            // the bar is a sixth of a narrow screen and reads as a component of
            // the layout rather than as an indicator.
            className={cn(
              "relative h-2 cursor-pointer overflow-hidden rounded-lg bg-white/40 shadow-lg transition-all duration-300 sm:h-3",
              isCurrent ? "w-14 sm:w-24" : "w-3 sm:w-6",
            )}
          >
            {/* The inner div acts as the animated fill */}
            <div
              className="h-full bg-white ease-linear"
              style={{
                width: isCurrent ? "100%" : "0%",
                transitionProperty: "width",
                // Animate over the timeout duration if active, snap to 0 immediately if inactive
                transitionDuration: isCurrent ? `${slideTimeout}ms` : "0ms",
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
