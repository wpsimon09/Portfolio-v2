type PostMetadata = {
  title: string;
  description: string;
  date: string;
  published?: boolean;
  tags?: string[];
};

type MarkdownModule = {
  metadata: PostMetadata;
  default: unknown;
};

export const load = async () => {
  const modules = import.meta.glob<MarkdownModule>("/src/lib/blog/*.md", {
    eager: true,
  });

  const posts = Object.entries(modules)
    .map(([path, module]) => {
      const slug = path.split("/").at(-1)?.replace(".md", "");

      return {
        slug,
        ...module.metadata,
      };
    })
    .filter((post) => post.published !== false)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return { posts };
};
