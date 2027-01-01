<script lang="ts">
  import { asset } from "$app/paths";

  // mdsvex passes these from markdown: ![alt](src "title")
  let {
    src = "",
    alt = "",
    title = "",
  }: { src?: string; alt?: string; title?: string } = $props();

  // Root-relative paths (e.g. /blog/clas/memory.png) point into the `static`
  // folder, so prefix them with the base path (needed on GitHub Pages).
  // External URLs (https://...) are left untouched.
  const resolvedSrc = $derived(
    src.startsWith("/") && !src.startsWith("//")
      ? asset(src as Parameters<typeof asset>[0])
      : src,
  );
</script>

<!--
  Markdown wraps images in a <p>, so only inline elements (span/img) are used
  here; a <figure> inside a <p> is invalid HTML and breaks hydration.
-->
<span class="block my-8">
  <img
    src={resolvedSrc}
    {alt}
    title={title || undefined}
    loading="lazy"
    decoding="async"
    class="mx-auto my-0 max-w-full h-auto rounded-lg border border-zinc-700"
  />
  {#if title}
    <span class="block mt-3 text-center text-sm text-white/50">{title}</span>
  {/if}
</span>
