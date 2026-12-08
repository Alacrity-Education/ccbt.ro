import type { Block } from "payload";

import { richTextEditor } from "@/fields/richTextEditor";
import { sectionBackground } from "@/fields/sectionBackground"
import { sectionDividers } from "@/fields/sectionDividers";

import { MONTHS_RO } from "./groupByMonth";

export const Archive: Block = {
  slug: "archive",
  interfaceName: "ArchiveBlock",
  fields: [
    {
      name: "introContent",
      type: "richText",
      editor: richTextEditor(["h2", "h3"]),
      label: "Intro Content",
      admin: {
        description:
          "Heading 3 renders as the eyebrow, Heading 2 as the heading, paragraphs as body text — in whatever order you write them. Add a Button block for the call to action.",
      },
    },
    {
      name: "style",
      type: "select",
      options: [
        { label: "Text", value: "text" },
        { label: "Cards", value: "cards" },
        { label: "Timeline", value: "timeline" },
      ],
      defaultValue: "text",
    },
    // The button used to live here as its own field, pinned below the intro and
    // only available to the Text style. It is a Button block inside introContent
    // now, so both styles can have one and the editor places it.
    // Cards only. The Text style sets its posts as a short run of coloured
    // plates beside an intro, and a date heading between them breaks the run
    // into pieces — see ArchiveBlock/Text.
    {
      name: "groupByDate",
      type: "checkbox",
      label: "Group by month and year",
      defaultValue: true,
      admin: {
        description:
          'Files the cards under a heading per calendar month — "Octombrie 2026" — newest month first. With this on, an Individual Selection is re-ordered by date rather than kept in the order you arranged it in.',
        condition: (_, siblingData) => siblingData.style === "cards",
      },
    },
    // Months headed even when no post is filed under them, so a link to
    // `/evenimente#aprilie-2026` has somewhere to land before April's events
    // are written up. A month that does have posts merges with its group.
    // A select and a number rather than a date picker: a month-only date is
    // stored as midnight in the editor's timezone, which is the last day of the
    // previous month in UTC — the month the build would then file it under.
    {
      name: "extraMonths",
      type: "array",
      label: "Months shown without posts",
      labels: { singular: "Month", plural: "Months" },
      admin: {
        initCollapsed: true,
        condition: (_, siblingData) =>
          siblingData.style === "cards" && siblingData.groupByDate !== false,
      },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "month",
              type: "select",
              required: true,
              options: MONTHS_RO.map((label, i) => ({
                label,
                value: String(i + 1),
              })),
              admin: { width: "50%" },
            },
            {
              name: "year",
              type: "number",
              required: true,
              min: 2000,
              max: 2100,
              admin: { width: "50%", step: 1 },
            },
          ],
        },
      ],
    },
    {
      name: "populateBy",
      type: "select",
      defaultValue: "collection",
      options: [
        {
          label: "Collection",
          value: "collection",
        },
        {
          label: "Individual Selection",
          value: "selection",
        },
      ],
    },
    {
      name: "relationTo",
      type: "select",
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === "collection",
      },
      defaultValue: "posts",
      label: "Collections To Show",
      options: [
        {
          label: "Posts",
          value: "posts",
        },
      ],
    },
    {
      name: "categories",
      type: "relationship",
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === "collection",
      },
      hasMany: true,
      label: "Categories To Show",
      relationTo: "categories",
    },
    {
      name: "limit",
      type: "number",
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === "collection",
        step: 1,
        description:
          "How many posts to take, newest first. On the Timeline style a month the limit cuts through is left out whole rather than shown with only some of its events, so set it high enough to cover the months you want shown.",
      },
      defaultValue: 10,
      label: "Limit",
    },
    {
      name: "selectedDocs",
      type: "relationship",
      admin: {
        condition: (_, siblingData) => siblingData.populateBy === "selection",
      },
      hasMany: true,
      label: "Selection",
      relationTo: ["posts"],
    },
    {
      name: "longCardStyles",
      type: "group",
      label: "Card Styles",
      admin: {
        condition: (_, siblingData) => siblingData.style === "cards",
      },
      fields: [
        {
          name: "card1",
          type: "select",
          label: "Card 1 Style",
          defaultValue: "primary",
          options: [
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
            { label: "Transparent", value: "transparent" },
          ],
        },
        {
          name: "card2",
          type: "select",
          label: "Card 2 Style",
          defaultValue: "secondary",
          options: [
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
            { label: "Transparent", value: "transparent" },
          ],
        },
        {
          name: "card3",
          type: "select",
          label: "Card 3 Style",
          defaultValue: "transparent",
          options: [
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
            { label: "Transparent", value: "transparent" },
          ],
        },
        {
          name: "card4",
          type: "select",
          label: "Card 4 Style",
          // Not "primary": the four cycle, so card 4 sits against card 1 at
          // every wrap and the two would be the same fill.
          defaultValue: "secondary",
          options: [
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
            { label: "Transparent", value: "transparent" },
          ],
        },
      ],
    },
    // Timeline only. The months link to the same month on another page — the
    // events page, whose Cards archive heads each month with an anchor — so
    // the button needs a page to go to and nothing else: the anchor comes from
    // the month's own name (see ArchiveBlock/MonthHeading).
    {
      name: "timelineLinkPage",
      type: "relationship",
      relationTo: "pages",
      label: "Month buttons lead to",
      admin: {
        condition: (_, siblingData) => siblingData.style === "timeline",
        description:
          'Each month gets a button to the same month on this page: with "Evenimente" chosen, the April button opens /evenimente#aprilie-2026. Leave empty for no buttons.',
      },
    },
    {
      name: "timelineLinkLabel",
      type: "text",
      label: "Button text",
      defaultValue: "Descoperă mai multe",
      admin: {
        condition: (_, siblingData) =>
          siblingData.style === "timeline" && Boolean(siblingData.timelineLinkPage),
      },
    },
    // The timeline runs full width on its own fill in either block, and is
    // finished with the cut edges the same way — see blocks/RenderBlocks.
    {
      name: "showDividers",
      type: "checkbox",
      label: "Show dividers",
      defaultValue: true,
      admin: {
        condition: (_, siblingData) => siblingData.style === "timeline",
      },
    },
    ...sectionDividers(
      (_, sibling) =>
        sibling?.style === "timeline" && sibling?.showDividers !== false,
    ),
      sectionBackground,
  ],
  labels: {
    plural: "Archives",
    singular: "Archive",
  },
};
