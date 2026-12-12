/**
 * Bytes as the reader needs them: a round number and a unit, because the point
 * is "can I open this on my phone", not accounting. Payload records `filesize`
 * on every upload, so this costs no extra field.
 *
 * Written with a decimal comma, as Romanian writes numbers: "2,5 MB".
 */
export const fileSize = (bytes?: number | null): string | null => {
  if (!bytes || bytes < 1) return null;
  const mb = bytes / 1_000_000;
  if (mb >= 1)
    return `${mb < 10 ? mb.toFixed(1).replace(".", ",") : Math.round(mb)} MB`;
  return `${Math.max(1, Math.round(bytes / 1000))} kB`;
};
