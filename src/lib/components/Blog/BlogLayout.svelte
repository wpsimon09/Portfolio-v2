<!--
  mdsvex layout used by every markdown blog post.
  Components exported from the module script replace the matching HTML
  elements that mdsvex generates from markdown (here: `img`).
-->
<script module lang="ts">
  import BlogImage from "./BlogImage.svelte";

  export { BlogImage as img };
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  let { children }: { children?: Snippet } = $props();
</script>

{@render children?.()}
