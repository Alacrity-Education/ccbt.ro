"use client";
import React, { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

import type { TimelineBlock as TimelineBlockProps } from "@/payload-types";

import RichText from "@/components/RichText";
import { CMSLink } from "@/components/Link";
import { Button } from "@/components/ui/button";
import { cn } from "@/utilities/ui";

/**
 * One month of the timeline. Written by hand in the Timeline block, or built
 * from posts by the Archive block's Timeline style (ArchiveBlock/Timeline) —
 * which produces this same shape, so both are drawn by the code below and
 * cannot drift apart.
 */
export type TimelineEntryData = NonNullable<TimelineBlockProps["entries"]>[number];

type Entry = TimelineEntryData;

// Coral "pivot" marker that straddles the rail above each column (verbatim SVG).
const Pivot: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    width="91"
    height="90"
    viewBox="0 0 91 90"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
  >
    <g filter="url(#tl_pivot_shadow)">
      <path
        d="M24.1016 19V43.7886V74.4288V81H4.10156V74.4288V43.7886V19H24.1016Z"
        fill="#E84935"
        stroke="#E84935"
        strokeWidth="0.2"
        strokeMiterlimit="10"
      />
      <path
        d="M55.1016 0V7.81155V23.1979V31H35.1016V23.1979V7.81155V0H55.1016Z"
        fill="#E84935"
      />
      <path
        d="M55.1016 51V58.8115V74.1979V82H35.1016V74.1979V58.8115V51H55.1016Z"
        fill="#E84935"
      />
      <path
        d="M86.1016 19V43.7886V74.4288V81H65.1016V74.4288V43.7886V19H86.1016Z"
        fill="#E84935"
        stroke="#E84935"
        strokeWidth="0.2"
        strokeMiterlimit="10"
      />
    </g>
    <defs>
      <filter
        id="tl_pivot_shadow"
        x="0"
        y="0"
        width="90.2031"
        height="90"
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity="0" result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy="4" />
        <feGaussianBlur stdDeviation="2" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
        />
        <feBlend
          mode="normal"
          in2="BackgroundImageFix"
          result="effect1_dropShadow"
        />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="effect1_dropShadow"
          result="shape"
        />
      </filter>
    </defs>
  </svg>
);

// The coral arrowhead that caps the right end of the rail — the arrowhead portion
// of SVG 1 only (the horizontal bars are drawn in CSS so they can extend under it).
const RailCap: React.FC<{
  className?: string;
  style?: React.CSSProperties;
}> = ({ className, style }) => (
  <svg
    className={className}
    style={style}
    viewBox="1183 0 171 89"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
    preserveAspectRatio="xMinYMid slice"
  >
    <g filter="url(#tl_cap_f1)">
      <path
        d="M1303.86 77.2908L1293.85 67.0086L1274.14 46.7559L1264.14 36.4862L1278.48 22.5371L1288.47 32.8068L1308.18 53.0595L1318.19 63.3416L1303.86 77.2908Z"
        fill="#FB3524"
      />
    </g>
    <g filter="url(#tl_cap_f2)">
      <path
        d="M1347.35 37.0694L1336.96 47.4525L1316.51 67.904L1306.14 78.2745L1292 64.1323L1302.37 53.7618L1322.82 33.3103L1333.21 22.9272L1347.35 37.0694Z"
        fill="#FB3524"
      />
    </g>
    <g filter="url(#tl_cap_f3)">
      <path
        d="M1334.24 80.1155L1333.31 79.1688L1293.13 37.8789L1307.46 23.9298L1347.65 65.2196L1348.57 66.1663L1349.04 66.6466L1334.7 80.5958L1334.24 80.1155Z"
        fill="#5F0058"
      />
    </g>
    <g filter="url(#tl_cap_f4)">
      <path
        d="M1280.33 80.4007L1279.39 79.464L1238.54 38.6094L1252.68 24.4672L1293.54 65.3219L1294.47 66.2586L1294.95 66.7338L1280.81 80.876L1280.33 80.4007Z"
        fill="#5F0058"
      />
    </g>
    <g filter="url(#tl_cap_f5)">
      <path
        d="M1201.21 0.000199377L1217.74 16.5244L1250.29 49.072L1266.79 65.5761L1252.65 79.7183L1236.14 63.2141L1203.6 30.6665L1187.07 14.1423L1201.21 0.000199377Z"
        fill="#FB3524"
      />
    </g>
    <defs>
      {["tl_cap_f1", "tl_cap_f2", "tl_cap_f3", "tl_cap_f4", "tl_cap_f5"].map(
        (id) => (
          <filter
            key={id}
            id={id}
            x="0"
            y="0"
            width="1400"
            height="120"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feColorMatrix
              in="SourceAlpha"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              result="hardAlpha"
            />
            <feOffset dy="4" />
            <feGaussianBlur stdDeviation="2" />
            <feComposite in2="hardAlpha" operator="out" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
            />
            <feBlend mode="normal" in2="BackgroundImageFix" result="fx" />
            <feBlend mode="normal" in="SourceGraphic" in2="fx" result="shape" />
          </filter>
        ),
      )}
    </defs>
  </svg>
);

// Mobile rail: the arrowhead turned on its side plus the long purple bar running
// down the right edge of the block.
//
// The artwork is 2270 tall but its bar ends — the "foot" — at 1879.48, so the
// viewBox is cropped there: with `meet` the foot then lands exactly on the bottom
// edge of the box it is given, and dropping the dead 390 units scales everything
// else up. `xMinYMax` keeps it pinned bottom-left if the box ratio ever differs.
const VRAIL_W = 415;
const VRAIL_FOOT = 1879.48;

// The x-range of the artwork's own descending bar (the path from y=768 down to
// the foot), as a share of the viewBox. The bar is continued in CSS below the
// artwork, and these keep the two in line whatever width the motif is drawn at.
const VRAIL_BAR = { left: `${(9.578 / VRAIL_W) * 100}%`, width: `${(123.81 / VRAIL_W) * 100}%` };

const VerticalRail: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    className={className}
    viewBox={`0 0 ${VRAIL_W} ${VRAIL_FOOT}`}
    preserveAspectRatio="xMinYMax meet"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
  >
    <path
      d="M264.615 512.015L258.895 517.735L9.42969 767.2L97.0025 854.773L346.468 605.307L352.187 599.588L355.089 596.686L267.517 509.113L264.615 512.015Z"
      fill="#5F0058"
    />
    <path
      d="M259.443 165.244L253.723 170.964L4.25781 420.429L91.8306 508.002L341.296 258.536L347.016 252.817L349.918 249.915L262.345 162.342L259.443 165.244Z"
      fill="#5F0058"
    />
    <path
      d="M9.57812 780.585V805.216V1879.48H133.388V805.216V780.585V768.088H9.57812V780.585Z"
      fill="#5F0058"
    />
    <g filter="url(#tl_vrail_shadow)">
      <path
        d="M17.4954 267.621L81.0628 329.586L206.272 451.638L269.762 513.528L356 424.779L292.51 362.889L167.301 240.837L103.733 178.872L17.4954 267.621Z"
        fill="#E84935"
      />
    </g>
    <path
      d="M274.827 10.456L210.636 74.7492L84.1981 201.387L20.0844 265.603L107.516 353.172L171.629 288.957L298.067 162.319L362.259 98.0257L274.827 10.456Z"
      fill="#E84935"
    />
    <g filter="url(#tl_vrail_shadow)">
      <path
        d="M8.70035 91.6436L14.5532 97.3489L269.82 346.181L356.058 257.432L100.791 8.60017L94.9384 2.89486L91.9688 0.000172625L5.73081 88.7489L8.70035 91.6436Z"
        fill="#5F0058"
      />
    </g>
    <g filter="url(#tl_vrail_shadow)">
      <path
        d="M6.93717 425.431L12.7283 431.232L265.305 684.208L352.736 596.638L100.16 343.662L94.3684 337.861L91.4302 334.919L3.99896 422.488L6.93717 425.431Z"
        fill="#5F0058"
      />
    </g>
    <path
      d="M503.999 915.325L401.841 813.006L200.621 611.467L98.5875 509.272L11.1562 596.841L113.19 699.037L314.41 900.576L416.568 1002.9L503.999 915.325Z"
      fill="#E84935"
    />
    <defs>
      {/* The three filters in the export are identical apart from their bounds, so
          one region generous enough to cover every path replaces all of them. */}
      <filter
        id="tl_vrail_shadow"
        x="-40"
        y="-40"
        width="620"
        height="2400"
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feFlood floodOpacity="0" result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset dy="4" />
        <feGaussianBlur stdDeviation="2" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
        />
        <feBlend mode="normal" in2="BackgroundImageFix" result="fx" />
        <feBlend mode="normal" in="SourceGraphic" in2="fx" result="shape" />
      </filter>
    </defs>
  </svg>
);

// Shared rail geometry (matches the SVG coordinate system, 89-unit tall zone).
const RAIL_H = 89;
const TOP_BAR = { top: 29, height: 20 };
const BOTTOM_BAR = { top: 60, height: 20 };

/**
 * The rail both layouts run along: two purple bars, optionally capped by the
 * arrowhead.
 *
 * It stays put while the entries travel underneath it, which is why it is out of
 * flow and the entries reserve RAIL_H for their own pivot. Mobile leaves the cap
 * off and runs the bars the full width of the screen; only desktop, where the
 * rail terminates the scrollable row, uses the arrowhead.
 */
const HorizontalRail: React.FC<{
  barClassName: string;
  capClassName?: string;
}> = ({ barClassName, capClassName }) => (
  <div
    aria-hidden
    className="pointer-events-none absolute top-0 right-0 left-0"
    style={{ height: RAIL_H }}
  >
    <div
      className={cn("bg-primary absolute left-0 shadow-md", barClassName)}
      style={{ top: TOP_BAR.top, height: TOP_BAR.height }}
    />
    <div
      className={cn("bg-primary absolute left-0", barClassName)}
      style={{ top: BOTTOM_BAR.top, height: BOTTOM_BAR.height }}
    />
    {capClassName && <RailCap className={cn("absolute top-1", capClassName)} />}
  </div>
);

const TimelineEntry: React.FC<{ entry: Entry }> = ({ entry }) => {
  const hasHref = entry.withLink && (entry.link?.url || entry.link?.reference);
  return (
    <div className="relative w-[300px] shrink-0 pr-10">
      {/* Pivot sits on the rail, above the content. */}
      <div style={{ height: RAIL_H }} className="relative">
        <Pivot className="absolute top-[21px] left-0 h-[90px] w-auto" />
      </div>
      <p className="text-secondary mt-10 mb-4 text-lg font-bold tracking-wide uppercase">
        {entry.date}
      </p>
      {entry.content && (
        <RichText
          className="[&_h3]:text-primary [&_h4]:text-primary text-base-content/80 [&_h3]:mt-5 [&_h3]:mb-1 [&_h3]:text-xl [&_h3]:font-bold [&_h4]:mt-5 [&_h4]:mb-1 [&_h4]:font-bold [&_p]:text-sm/relaxed"
          data={entry.content}
          enableGutter={false}
        />
      )}
      {hasHref && (
        <CMSLink
          {...entry.link}
          appearance="brand"
          className="btn-brand-xs mt-6"
        />
      )}
    </div>
  );
};

// Mobile entry: one full-width panel of the carousel. It carries its own pivot in
// the rail zone, the same way the desktop column does, so the marker travels with
// the entry while the rail behind it stays put.
//
// Sizing is left to Tailwind's prose defaults — the block previously set every
// size by hand (72px date, 48px h3, 27px body), which on a phone filled the
// screen with one entry. Only colour is overridden here.
const StackedEntry: React.FC<{ entry: Entry }> = ({ entry }) => {
  const hasHref = entry.withLink && (entry.link?.url || entry.link?.reference);
  const copyRef = useRef<HTMLDivElement>(null);
  const copyInnerRef = useRef<HTMLDivElement>(null);
  const [isClipped, setIsClipped] = useState(false);

  // The copy box now hugs its text, so the fade can no longer be left on
  // permanently — over an entry that fits it would grey out the last line of a
  // perfectly complete paragraph. Both boxes are watched because either can
  // change without the other: the outer one when the panel resizes, the inner
  // one when the text reflows (a late webfont, a rotation).
  useEffect(() => {
    const box = copyRef.current;
    if (!box) return;

    // Measured off the content's own height, not `scrollHeight`: under
    // `overflow: clip` the box is not a scroll container, so `scrollHeight`
    // collapses to `clientHeight` and would report nothing as ever cut.
    const measure = () => {
      const content = copyInnerRef.current;
      if (!content) return;
      setIsClipped(content.offsetHeight - box.clientHeight > 1);
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(box);
    if (copyInnerRef.current) observer.observe(copyInnerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    // A panel is exactly one screen wide, so the padding that keeps the copy off
    // the screen edge and clear of the vertical motif lives here rather than on
    // the track. That is what lets the track run edge to edge — see the note by
    // the carousel.
    <div className="flex h-full w-full shrink-0 snap-start flex-col pl-6 pr-[104px] min-[400px]:pr-[128px] min-[520px]:pr-[152px] sm:pr-[172px]">
      <div style={{ height: RAIL_H }} className="relative shrink-0">
        <Pivot className="absolute top-[29px] left-0 h-[90px] w-auto" />
      </div>

      {/* Copy that outgrows the panel is cut, not scrolled — the section's own
          height never changes, and a nested scroller inside a horizontal swipe
          carousel fights the swipe for the same gesture.

          The button is a sibling rather than the last thing in this box, so the
          copy yields to it rather than the other way round: `flex-initial`
          (grow 0, shrink 1) lets this box take its natural height while there is
          room, then gives ground once there is not. A long entry therefore loses
          lines off the bottom instead of pushing its call to action out of the
          panel, and a short one still sits its button directly under the text
          rather than stranding it at the foot of the panel. */}
      <div className="relative flex min-h-0 flex-initial flex-col">
        {/* `clip`, not `hidden`: `hidden` still makes this a scroll container,
            so script — and the browser itself, when focus lands on a link in the
            cut-off part — can scroll it and strand the panel mid-paragraph.
            `clip` is not a scroll container at all. */}
        <div ref={copyRef} className="min-h-0 overflow-clip pt-14">
          <div ref={copyInnerRef}>
            <p className="text-secondary mb-4 text-2xl font-bold tracking-wide uppercase">
              {entry.date}
            </p>
            {entry.content && (
              <RichText
                className="prose [&_h3]:text-primary [&_h4]:text-primary text-base-content/80"
                data={entry.content}
                enableGutter={false}
              />
            )}
          </div>
        </div>

        {/* Only drawn over copy that really is cut off, and sitting on the copy's
            own bottom edge — which is above the button, not at the foot of the
            panel. Signals "there is more here" rather than slicing a line of
            text in half. */}
        {isClipped && (
          <div
            aria-hidden
            className="from-base-100 pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t to-transparent"
          />
        )}
      </div>

      {/* self-start keeps the button its own width — a stretched flex item would
          run the full panel. */}
      {hasHref && (
        <CMSLink
          {...entry.link}
          appearance="brand"
          className="btn-brand-xs mt-6 shrink-0 self-start"
        />
      )}
    </div>
  );
};

// Prev / next controls, shared by both layouts. `size` scales the whole control;
// mobile runs them at 1.2x, desktop keeps the original 48px.
const NudgeControls: React.FC<{
  className?: string;
  iconClassName?: string;
  buttonClassName?: string;
  onNudge: (dir: -1 | 1) => void;
}> = ({
  className,
  iconClassName = "h-6 w-6",
  buttonClassName = "h-12 w-12",
  onNudge,
}) => (
  <div className={className}>
    <Button
      variant="brand"
      size="clear"
      onClick={() => onNudge(-1)}
      aria-label="Înapoi"
      className={cn("btn-brand-icon", buttonClassName)}
    >
      <FiChevronLeft className={iconClassName} />
    </Button>
    <Button
      variant="brand"
      size="clear"
      onClick={() => onNudge(1)}
      aria-label="Înainte"
      className={cn("btn-brand-icon", buttonClassName)}
    >
      <FiChevronRight className={iconClassName} />
    </Button>
  </div>
);

export const TimelineBlock: React.FC<{ entries?: Entry[] | null }> = ({
  entries,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  // Both layouts open on the most recent entry: the timeline runs oldest-left to
  // newest-right, so the far right is where a reader starts and scrolls back from.
  const [entryIdx, setEntryIdx] = useState(() =>
    Math.max((entries?.length ?? 1) - 1, 0),
  );

  useEffect(() => {
    const toEnd = (el: HTMLDivElement | null) => {
      // A hidden layout measures 0 wide, so this is a no-op for whichever of the
      // two is not on screen.
      if (el) el.scrollLeft = el.scrollWidth;
    };

    toEnd(scrollRef.current);
    toEnd(trackRef.current);

    // Re-assert once layout has settled. On first paint the panels can still be
    // measuring, and a track whose width is not final yet lands short of the end.
    const frame = requestAnimationFrame(() => {
      toEnd(scrollRef.current);
      toEnd(trackRef.current);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Keep the index in step with a swipe, so the arrows stay correct whichever way
  // the reader moved. Derived from scroll position rather than tracked separately
  // — one panel is exactly one viewport wide, so the division is the index.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const width = el.clientWidth || 1;
        setEntryIdx(Math.round(el.scrollLeft / width));
      });
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!entries || entries.length === 0) return null;

  const nudge = (dir: -1 | 1) => {
    scrollRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  // Mobile advances one whole entry, in the direction the arrow points.
  const step = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const next = Math.min(Math.max(entryIdx + dir, 0), entries.length - 1);
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return (
    <>
      {/* ---------- Mobile: one entry per screen, travelling left/right ---------- */}
      {/* The bottom padding is the gap the vertical motif runs through: its foot is
          pinned to the padding edge, so the bar carries on past the controls and is
          cut off exactly where the next block starts.
          RenderBlocks wraps every block in `mb-16`, and a margin is outside this
          box — nothing can be painted in it. So the 64px is taken into the padding
          instead and given back with `-mb-16`: same rhythm, but the motif now runs
          through that gap too and is clipped at the far edge of it. */}
      {/* No top padding: the rail is positioned from this box's top edge and each
          entry reserves RAIL_H for its pivot, so any padding here would slide the
          two out of register. */}
      <div className="relative -mb-16 w-full overflow-hidden pb-36 md:hidden">
        {/* The vertical motif: the artwork's head, then its descending bar
            continued in CSS to whatever height is left.

            The head is dropped by half its own height. The spacer that does it is
            sized by aspect ratio rather than a pixel offset, because the head's
            height follows its width — 415:1879 in the viewBox, so a 415:940 box is
            exactly half of it at every one of the four widths below. Once the head
            no longer fits, the bar under it collapses and the artwork runs past
            the bottom edge, where the section's overflow clips it. */}
        <div
          aria-hidden
          className="pointer-events-none absolute z-10 right-0 bottom-0 flex w-[84px] flex-col min-[400px]:w-[104px] min-[520px]:w-[124px] sm:w-[140px]"
          style={{ top: RAIL_H }}
        >
          <div className="aspect-[415/940] w-full shrink-0" />
          <VerticalRail className="h-auto w-full shrink-0" />
          <div className="relative w-full grow">
            <span
              className="bg-primary absolute inset-y-0"
              style={VRAIL_BAR}
            />
          </div>

          {/* Wherever the section ends the bar is sliced off square, which reads
              as a rendering fault rather than a design — and the cut lands in
              open background, so there is nothing for it to run into. This fades
              its last stretch out into the page instead. It is the final child
              of the motif, so it paints over both the artwork and the bar below
              it without needing a stacking context of its own. */}
          <div
            aria-hidden
            className="from-base-100 pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t to-transparent"
          />
        </div>

        {/* The rail runs the full width of the screen, uncapped — it reads as a
            line the entries hang from rather than a track with an end, and the
            arrowhead is left to the desktop layout where the row really does
            terminate. Sits at section level, not inside the copy lane, so it
            bleeds past both edges. */}
        <HorizontalRail barClassName="right-0" />

        {/* The carousel runs the full width of the section, matching the rail
            above it. Held inside a padded lane instead, a panel was ~130px
            narrower than the band, so a pivot entered and left well inside the
            rail's ends and the travel looked clipped. Each panel now carries its
            own padding (see StackedEntry) so the copy still sits in from the edge
            and clear of the motif, while the pivot crosses the whole band.

            A fixed height means the section never resizes as you move through it —
            which is what made the old vertical paging lurch. Native scroll-snap so
            a swipe works as well as the arrows. */}
        {/* The fade that covers a clipped entry lives on each panel's copy box
            rather than across the track, so it sits at the edge the text is
            actually cut at — which is above the button, not at the foot of the
            panel. See StackedEntry. */}
        <div
          ref={trackRef}
          className="flex h-[60svh] snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {entries.map((entry, i) => (
            <StackedEntry key={entry.id ?? i} entry={entry} />
          ))}
        </div>

        {/* Controls keep the lane inset the track gave up — they are not part of
            the travelling strip, so they stay clear of the motif. */}
        <div className="pl-6 pr-[104px] min-[400px]:pr-[128px] min-[520px]:pr-[152px] sm:pr-[172px]">
          {/* Spread apart rather than paired, so the two arrows read as opposite
              directions instead of one control. */}
          <NudgeControls
            className="mt-6 flex max-w-[260px] items-center justify-between"
            buttonClassName="h-[58px] w-[58px]"
            iconClassName="h-7 w-7"
            onNudge={step}
          />
        </div>
      </div>

      {/* ---------- Desktop: the horizontal rail, unchanged ---------- */}
      <div className="hidden w-full pt-12 md:block md:pt-16">
        {/* Full-bleed scroll area — the rail runs edge to edge, not capped to the container. */}
        <div
          ref={scrollRef}
          className="w-full [scrollbar-width:none] overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden"
        >
          {/* min-w-full keeps the rail spanning the whole screen even with few columns;
            justify-end right-aligns the entries against the arrow end. */}
          <div className="relative flex w-max min-w-full justify-end pt-2 pr-4 pl-6 sm:pl-8 lg:pl-12">
            {/* The cap shrinks on small screens so a card stays visible beside it. */}
            <HorizontalRail
              barClassName="right-[70px] sm:right-[138px]"
              capClassName="right-6 h-[89px] w-[100px] sm:right-9 sm:w-[171px]"
            />

            {entries.map((entry, i) => (
              <TimelineEntry key={entry.id ?? i} entry={entry} />
            ))}
            {/* Trailing space so the arrowhead cap sits past the last column when scrolling. */}
            <div className="w-[120px] shrink-0 sm:w-[210px]" />
          </div>
        </div>

        {/* Prev / next nudge controls. */}
        <NudgeControls
          className="container mx-auto mt-8 flex items-center justify-between"
          onNudge={nudge}
        />
      </div>
    </>
  );
};
