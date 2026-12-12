"use client";

import { RowLabelProps, useRowLabel } from "@payloadcms/ui";

import type { DocumentsBlock } from "@/payload-types";

type Section = NonNullable<DocumentsBlock["sections"]>[number];
type Item = NonNullable<Section["items"]>[number];

/**
 * Rows start collapsed, so without these every row reads "Document 01" and an
 * editor has to open each one to find the right file.
 */
export const DocumentSectionRowLabel: React.FC<RowLabelProps> = () => {
  const row = useRowLabel<Section>();
  const number = row?.rowNumber !== undefined ? row.rowNumber + 1 : "";
  return <div>{row?.data?.title || `Section ${number}`}</div>;
};

export const DocumentRowLabel: React.FC<RowLabelProps> = () => {
  const row = useRowLabel<Item>();
  const number = row?.rowNumber !== undefined ? row.rowNumber + 1 : "";
  return <div>{row?.data?.title || `Document ${number}`}</div>;
};
