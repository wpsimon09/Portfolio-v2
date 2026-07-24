import { error } from "@sveltejs/kit";
import type { EntryGenerator, PageLoad } from "./$types";

type MarkdownModule = {
  default: unknown;
  metadata: {
    title: string;
    description: string;
    date: string;
    published?: boolean;
    tags?: string[];
  };
};

const posts = import.meta.glob<MarkdownModule>("/src/lib/blog/*.md");

function getSlug(path: string): string {
  return path.split("/").at(-1)!.replace(/\.md$/, "").toLowerCase();
}

export const entries: EntryGenerator = () => {
  return Object.keys(posts).map((path) => ({
    slug: getSlug(path),
  }));
};

export const load: PageLoad = async ({ params }) => {
  const requestedSlug = params.slug.toLowerCase();

  const matchingPath = Object.keys(posts).find(
    (path) => getSlug(path) === requestedSlug,
  );

  if (!matchingPath) {
    console.error("Blog post not found", {
      requestedSlug,
      availablePaths: Object.keys(posts),
      availableSlugs: Object.keys(posts).map(getSlug),
    });

    error(404, "Post not found");
  }

  const post = await posts[matchingPath]();

  if (post.metadata.published === false) {
    error(404, "Post not found");
  }

  return {
    content: post.default,
    metadata: post.metadata,
  };
};
