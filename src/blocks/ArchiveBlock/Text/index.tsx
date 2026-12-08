import type { Post, ArchiveBlock as ArchiveBlockProps } from "@/payload-types";

import React from "react";

import Link from "next/link";

import RichText from "@/components/RichText";
import { brandSurface } from "@/utilities/brand";
import { cn } from "@/utilities/ui";

import { fetchArchivePosts } from "../fetchPosts";

/**
 * One entry in the list. The two brand surfaces alternate down the list, so
 * `index` is its position in that list.
 *
 * No month headings here: this style sets the posts as a short run of
 * coloured plates beside an intro, where a date heading between them breaks
 * the run into pieces. The months belong to the Cards style — see
 * ArchiveBlock/config, which is why the toggle only shows there.
 */
const PostRow: React.FC<{ post: Post; index: number }> = ({ post, index }) => (
  <Link
    href={`/posts/${post.slug}`}
    className={cn(
      "group rounded-box block px-8 py-7 transition-transform duration-200 hover:-translate-y-1",
      brandSurface(index % 2 === 0 ? "purple" : "coral"),
    )}
  >
    <h3 className="text-xl font-bold sm:text-2xl">{post.title}</h3>
    <span className="mt-2 inline-flex text-sm font-semibold tracking-[0.15em] uppercase opacity-80 group-hover:underline">
      Află mai multe
    </span>
  </Link>
);

export const TextArchiveBlock: React.FC<
  ArchiveBlockProps & {
    id?: string | null;
  }
> = async (props) => {
  const { id, introContent } = props;

  const { posts } = await fetchArchivePosts(props, 4);

  return (
    <div className="container mx-auto" id={`block-${id}`}>
      <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
        {/* Intro — eyebrow, heading, body and the button all come from
            introContent; the `display` preset maps h3/h2/paragraph onto them. */}
        <div className="max-w-xl">
          {introContent && (
            <RichText
              data={introContent}
              preset="display"
              enableGutter={false}
            />
          )}
        </div>

        {/* Event list */}
        {posts.length > 0 && (
          <div className="flex flex-col gap-5">
            {posts.map((post, i) => (
              <PostRow key={post.id ?? i} post={post} index={i} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
