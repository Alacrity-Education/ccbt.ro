import type { Block } from "payload";

import { sectionBackground } from "@/fields/sectionBackground";

/**
 * Public documents — regulations, reports, decisions — listed under headings,
 * each one a file to open.
 *
 * Kept apart from the Publications block on purpose: a publication is a book
 * with a designed cover, which that block shows whole. A regulation or a
 * report has no cover, and asking for one is what made documents impossible
 * to publish there.
 *
 * The file is an upload to the media collection, which sets no mimeTypes, so
 * a PDF, a Word document or a spreadsheet all go in the same way and are
 * served as uploaded.
 */
export const DocumentsBlock: Block = {
  slug: "documents",
  interfaceName: "DocumentsBlock",
  labels: { singular: "Documents", plural: "Documents" },
  fields: [
    {
      name: "sections",
      type: "array",
      label: "Sections",
      labels: { singular: "Section", plural: "Sections" },
      minRows: 1,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: "@/blocks/Documents/RowLabel#DocumentSectionRowLabel",
        },
      },
      fields: [
        { name: "title", type: "text", label: "Section title" },
        {
          name: "items",
          type: "array",
          label: "Documents",
          labels: { singular: "Document", plural: "Documents" },
          minRows: 1,
          admin: {
            initCollapsed: true,
            components: {
              RowLabel: "@/blocks/Documents/RowLabel#DocumentRowLabel",
            },
          },
          fields: [
            { name: "title", type: "text", required: true, label: "Title" },
            {
              name: "file",
              type: "upload",
              relationTo: "media",
              required: true,
              label: "File",
            },
            {
              name: "date",
              type: "date",
              label: "Date",
              admin: {
                date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" },
              },
            },
            { name: "description", type: "textarea", label: "Description" },
          ],
        },
      ],
    },
    sectionBackground,
  ],
};
