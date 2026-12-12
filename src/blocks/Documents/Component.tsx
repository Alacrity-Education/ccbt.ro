import React from "react";
import { FiExternalLink, FiFileText } from "react-icons/fi";

import type {
  DocumentsBlock as Props,
  Media as MediaType,
} from "@/payload-types";

import { MONTHS_RO, calendarDate } from "@/blocks/ArchiveBlock/groupByMonth";
import { brandSurface } from "@/utilities/brand";
import { fileSize } from "@/utilities/fileSize";
import { getMediaUrl } from "@/utilities/getMediaUrl";
import { headingId } from "@/utilities/headingId";
import { cn } from "@/utilities/ui";

type Section = NonNullable<Props["sections"]>[number];
type Item = NonNullable<Section["items"]>[number];

const isMedia = (v: unknown): v is MediaType =>
  typeof v === "object" && v !== null && "url" in v;

/** "PDF", "DOCX", "XLSX" — what the file is, read from its own name. */
const fileType = (doc: MediaType): string | null => {
  const name = doc.filename ?? "";
  const dot = name.lastIndexOf(".");
  if (dot > 0 && dot < name.length - 1) return name.slice(dot + 1).toUpperCase();
  return doc.mimeType === "application/pdf" ? "PDF" : null;
};

/**
 * "19 februarie 2026", on the centre's own calendar: the date an editor picks
 * is stored as a moment, and read on a UTC build server it can land on the day
 * before (see calendarDate).
 */
const documentDate = (
  value?: string | null,
): { label: string; iso: string } | null => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const { year, month, day } = calendarDate(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    label: `${day} ${MONTHS_RO[month].toLowerCase()} ${year}`,
    iso: `${year}-${pad(month + 1)}-${pad(day)}`,
  };
};

/**
 * One document. The title is the link, and its hit area is stretched over the
 * whole row so the row can be tapped anywhere; the description and date stay
 * outside the link so a screen reader announces a short name — the title, the
 * file type and size, and that it opens in a new tab.
 *
 * It opens rather than downloads: the file sits on the CMS origin, where a
 * `download` attribute is ignored, and a PDF reads in the browser anyway.
 */
const DocumentRow: React.FC<{ item: Item; file: MediaType }> = ({
  item,
  file,
}) => {
  const href = getMediaUrl(file.url, file.updatedAt);
  const date = documentDate(item.date);
  const meta = [fileType(file), fileSize(file.filesize)]
    .filter(Boolean)
    .join(", ");

  return (
    // The link's own outline would trace only the title; the row is the
    // target, so the row takes the focus ring — keyboard focus only.
    <li className="group border-base-300 bg-base-100 hover:border-primary has-[a:focus-visible]:border-primary has-[a:focus-visible]:outline-primary relative flex items-start gap-4 border-2 p-4 transition-colors has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 sm:p-5">
      <FiFileText aria-hidden className="text-primary mt-0.5 h-7 w-7 shrink-0" />
      <div className="min-w-0 flex-1">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-barlow-semi text-primary text-lg leading-snug font-bold break-words underline-offset-4 group-hover:underline after:absolute after:inset-0 focus-visible:outline-none"
        >
          {item.title}
          <span className="sr-only">
            {` (${[meta, "se deschide într-o filă nouă"].filter(Boolean).join(", ")})`}
          </span>
        </a>
        {item.description && (
          <p className="text-base-content/80 mt-1 text-sm whitespace-pre-line sm:text-base">
            {item.description}
          </p>
        )}
        {(date || meta) && (
          <p className="text-base-content/80 mt-2 flex flex-wrap gap-x-3 text-sm">
            {date && <time dateTime={date.iso}>{date.label}</time>}
            {meta && <span aria-hidden>{meta}</span>}
          </p>
        )}
      </div>
      <FiExternalLink
        aria-hidden
        className="text-base-content/60 group-hover:text-primary mt-1 h-5 w-5 shrink-0"
      />
    </li>
  );
};

/** The section's heading, in the pill the Gallery and Team blocks use. */
const SectionLabel: React.FC<{ title: string }> = ({ title }) => (
  <h2
    className={cn(
      "font-barlow-semi mb-6 inline-block scroll-mt-24 rounded-sm px-8 py-1.5 text-lg font-semibold sm:text-xl",
      // Purple only: white on coral falls short of the 4.5:1 contrast body
      // text needs, and these labels are body-sized.
      brandSurface("purple"),
    )}
    id={headingId(title) || undefined}
  >
    {title}
  </h2>
);

export const DocumentsBlockComponent: React.FC<
  Props & { id?: string | null }
> = ({ sections }) => {
  // A document whose file failed to populate comes back as a bare id: there is
  // nothing to open, so it is left out rather than shown as a dead row.
  const rendered = (sections ?? [])
    .map((section) => ({
      section,
      items: (section.items ?? []).flatMap((item) =>
        isMedia(item.file) ? [{ item, file: item.file }] : [],
      ),
    }))
    .filter(({ items }) => items.length > 0);

  if (rendered.length === 0) return null;

  return (
    <div className="container mx-auto">
      {rendered.map(({ section, items }, i) => (
        <div key={section.id ?? i} className={cn(i > 0 && "mt-14")}>
          {section.title && <SectionLabel title={section.title} />}
          <ul className="grid list-none gap-4 p-0 lg:grid-cols-2">
            {items.map(({ item, file }, j) => (
              <DocumentRow key={item.id ?? j} item={item} file={file} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};
