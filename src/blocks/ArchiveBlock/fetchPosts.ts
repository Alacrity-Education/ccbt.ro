import type { ArchiveBlock as ArchiveBlockProps, Post } from "@/payload-types";

import { getReader } from "@/utilities/frontendData";

type Source = Pick<
  ArchiveBlockProps,
  "populateBy" | "categories" | "limit" | "selectedDocs"
>;

/**
 * The posts an Archive block shows, whichever style draws them: the newest
 * from the collection, optionally narrowed to some categories, or the editor's
 * own selection.
 *
 * `truncated` says the collection held more posts than the limit let through.
 * Only the timeline acts on it — a month cut short by the limit would read as a
 * month with fewer events, so it drops that month rather than show it half-full.
 *
 * A relationship that failed to populate comes back as a bare id, and every
 * style needs the document, so those are dropped rather than drawn as empty
 * shells.
 */
export const fetchArchivePosts = async (
  { populateBy, categories, limit, selectedDocs }: Source,
  defaultLimit: number,
): Promise<{ posts: Post[]; truncated: boolean }> => {
  let posts: Post[] = [];
  let truncated = false;

  if (populateBy === "collection") {
    const payload = await getReader();

    const categoryIds = categories?.map((category) =>
      typeof category === "object" ? category.id : category,
    );

    const result = await payload.find({
      collection: "posts",
      depth: 1,
      sort: "-publishedAt",
      limit: limit || defaultLimit,
      ...(categoryIds && categoryIds.length > 0
        ? { where: { categories: { in: categoryIds } } }
        : {}),
    });

    posts = result.docs;
    truncated = Boolean(result.hasNextPage);
  } else if (selectedDocs?.length) {
    posts = selectedDocs
      .map((post) => (typeof post.value === "object" ? post.value : null))
      .filter(Boolean) as Post[];
  }

  return {
    posts: posts.filter((post) => typeof post === "object" && post !== null),
    truncated,
  };
};
