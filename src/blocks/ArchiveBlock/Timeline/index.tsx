import type { ArchiveBlock as ArchiveBlockProps, Post } from "@/payload-types";

import React from "react";

import RichText from "@/components/RichText";
import {
  TimelineBlock,
  type TimelineEntryData,
} from "@/blocks/Timeline/Component";
import { getReader } from "@/utilities/frontendData";
import { headingId } from "@/utilities/headingId";

import { fetchArchivePosts } from "../fetchPosts";
import {
  calendarDate,
  groupPostsByMonth,
  MONTHS_RO_SHORT,
  postDate,
} from "../groupByMonth";

type EntryContent = NonNullable<TimelineEntryData["content"]>;

/** Enough to fill a season, for a block saved without a limit of its own. */
const DEFAULT_LIMIT = 20;

const BUTTON_LABEL = "Descoperă mai multe";

/**
 * The day a post is listed under, as the programme prints it: "23 APR". One
 * day, because a post carries one date — the one it is filed under on the
 * events page, so the timeline and that page always agree on the month.
 */
const dayLabel = (post: Post): string | null => {
  const date = postDate(post);
  if (!date) return null;
  const { day, month } = calendarDate(date);
  return `${day} ${MONTHS_RO_SHORT[month]}`;
};

// Lexical's format bits.
const BOLD = 1;
const ITALIC = 2;

const textNode = (text: string, format = 0) => ({
  type: "text",
  version: 1,
  text,
  format,
  mode: "normal",
  style: "",
  detail: 0,
});

/**
 * A month's events, as the rich text an editor would have typed into the
 * Timeline block: one paragraph per post, "Title/ 23 APR", the title in bold
 * and linking to the post, the date in italics — the way the hand-written
 * entries set them.
 *
 * Built as rich text rather than drawn here so it goes through exactly the
 * styles the hand-written entries do — on the rail, on a phone, in the clipped
 * mobile panel — and the two kinds of timeline cannot come to look different.
 */
const eventList = (posts: Post[]): EntryContent => ({
  root: {
    type: "root",
    version: 1,
    format: "",
    indent: 0,
    direction: "ltr",
    children: posts.map((post) => {
      const day = dayLabel(post);
      return {
        type: "paragraph",
        version: 1,
        format: "",
        indent: 0,
        direction: "ltr",
        textFormat: 0,
        textStyle: "",
        children: [
          {
            type: "link",
            version: 3,
            id: `post-${post.id}`,
            format: "",
            indent: 0,
            direction: "ltr",
            fields: {
              linkType: "custom",
              url: `/posts/${post.slug}`,
              newTab: false,
            },
            children: [textNode(post.title, BOLD)],
          },
          ...(day ? [textNode("/ "), textNode(day, ITALIC)] : []),
        ],
      };
    }),
  },
});

/**
 * Where the month buttons go: the page the editor picked, whose own Archive
 * block heads every month with an anchor (see ArchiveBlock/MonthHeading).
 *
 * The relationship arrives as a bare id when the reader may not see that page —
 * a draft, say — and a button to a page the public cannot open is worse than
 * none, so it is looked up with the public's access and dropped if it is not
 * there.
 */
const pagePath = async (
  page: ArchiveBlockProps["timelineLinkPage"],
): Promise<string | null> => {
  if (!page) return null;

  let slug = typeof page === "object" ? page.slug : null;

  if (typeof page === "number") {
    const payload = await getReader();
    const found = await payload.find({
      collection: "pages",
      where: { id: { equals: page } },
      limit: 1,
      depth: 0,
      pagination: false,
      overrideAccess: false,
      select: { slug: true },
    });
    slug = found.docs[0]?.slug ?? null;
  }

  if (!slug) return null;
  return slug === "home" ? "/" : `/${slug}`;
};

/**
 * The Archive block drawn as the timeline: posts gathered by month, oldest
 * month on the left, each month listing its posts in date order.
 *
 * It fills itself — a post published with a date is on the timeline at the
 * next build, under its month, with no entry to write. A month exists only
 * while a post is filed under it, so unlike the Cards style there are no empty
 * months to add by hand.
 */
export const TimelineArchiveBlock = async (
  props: ArchiveBlockProps & { id?: string | null },
) => {
  const { id, introContent, timelineLinkPage, timelineLinkLabel } = props;

  const [{ posts, truncated }, linkPath] = await Promise.all([
    fetchArchivePosts(props, DEFAULT_LIMIT),
    pagePath(timelineLinkPage),
  ]);

  // Posts with no date have no month to sit in, and a timeline has nowhere
  // else to put them — they are left to the events page.
  const { groups } = groupPostsByMonth(posts);

  // The posts come newest first, so when the limit cut the list short it cut
  // through the oldest month. That month is left out whole rather than shown
  // with only some of its events — unless it is the only one there is.
  const complete = truncated && groups.length > 1 ? groups.slice(0, -1) : groups;

  const entries: TimelineEntryData[] = complete
    .slice()
    .reverse()
    .map((group) => ({
      id: group.key,
      date: group.label,
      content: eventList(group.posts.slice().reverse()),
      withLink: Boolean(linkPath),
      link: linkPath
        ? {
            type: "custom",
            url: `${linkPath}#${headingId(group.label)}`,
            label: timelineLinkLabel || BUTTON_LABEL,
            newTab: false,
          }
        : undefined,
    }));

  if (entries.length === 0) return null;

  return (
    <div id={`block-${id}`}>
      {introContent && (
        <div className="container mb-6">
          <RichText
            className="ms-0"
            data={introContent}
            preset="display"
            enableGutter={false}
          />
        </div>
      )}
      <TimelineBlock entries={entries} />
    </div>
  );
};
