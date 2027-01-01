import adapter from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { escapeSvelte, mdsvex } from "mdsvex";
import { createHighlighter } from "shiki";
import { fileURLToPath } from "node:url";

const theme = "github-dark";

const highlighter = await createHighlighter({
  themes: [theme],
  langs: [
    "text",
    "javascript",
    "typescript",
    "svelte",
    "html",
    "css",
    "json",
    "bash",
    "c++",
    "glsl",
  ],
});

/** @type {import("mdsvex").MdsvexOptions} */
const mdsvexOptions = {
  extensions: [".md"],

  // Wraps every post; replaces markdown images with the BlogImage component.
  layout: fileURLToPath(
    new URL("./src/lib/components/Blog/BlogLayout.svelte", import.meta.url),
  ),

  highlight: {
    highlighter: async (code, lang = "text") => {
      const loadedLanguages = highlighter.getLoadedLanguages();
      const language = loadedLanguages.includes(lang) ? lang : "text";

      const html = highlighter.codeToHtml(code, {
        lang: language,
        theme,
      });

      return `{@html \`${escapeSvelte(html)}\`}`;
    },
  },
};

/** @type {import("@sveltejs/kit").Config} */
const config = {
  extensions: [".svelte", ".md"],

  preprocess: [vitePreprocess(), mdsvex(mdsvexOptions)],

  compilerOptions: {
    // mdsvex generates legacy Svelte syntax ($$props) for layouts, so markdown
    // files are left in compatibility mode instead of forcing runes.
    runes: ({ filename }) =>
      filename?.split(/[/\\]/).includes("node_modules") ||
      filename?.endsWith(".md")
        ? undefined
        : true,
  },

  kit: {
    adapter: adapter({
      pages: "build",
      assets: "build",
      precompress: false,
      strict: false,
    }),

    prerender: {
      // only ignore the particular 404 that breaks your build; otherwise throw
      handleHttpError: ({ status, path, referrer, message }) => {
        // ignore 404 for root when using a non-empty `paths.base`
        if (status === 404 && path === "/") return;
        // otherwise fail the build (default)
        throw new Error(message);
      },
    },

    paths: {
      base: process.argv.includes("dev") ? "" : (process.env.BASE_PATH ?? ""),
    },
  },
};

export default config;
