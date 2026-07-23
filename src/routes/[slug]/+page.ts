import { error } from "@sveltejs/kit";
import type { PageLoad } from "./$types";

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

export const load: PageLoad = async ({ params }) => {
  const path = `/src/lib/blog/${params.slug}.md`;
  const importer = posts[path];

  if (!importer) {
    error(404, "Post not found");
  }

  const post = await importer();

  if (post.metadata.published === false) {
    error(404, "Post not found");
  }

  return {
    content: post.default,
    metadata: post.metadata,
  };
};
