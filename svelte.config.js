import adapter from "@sveltejs/adapter-static";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { escapeSvelte, mdsvex } from "mdsvex";
import { createHighlighter } from "shiki";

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
    runes: ({ filename }) =>
      filename?.split(/[/\\]/).includes("node_modules") ? undefined : true,
  },

  kit: {
    adapter: adapter({
      pages: "build",
      assets: "build",
      precompress: false,
      strict: false,
    }),

    paths: {
      base: process.argv.includes("dev") ? "" : (process.env.BASE_PATH ?? ""),
    },
  },
};

export default config;
