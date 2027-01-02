<script lang="ts">
  import { asset } from "$app/paths";

  let {
    src = "",
    alt = "",
    title = "",
  }: { src?: string; alt?: string; title?: string } = $props();

  const resolvedSrc = $derived(
    src.startsWith("/") && !src.startsWith("//")
      ? asset(src as Parameters<typeof asset>[0])
      : src,
  );

  let open = $state(false);

  function onKeydown(e: KeyboardEvent) {
    if (open && e.key === "Escape") open = false;
  }

  $effect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  });
</script>

<svelte:window onkeydown={onKeydown} />

<span class="block my-2">
  <button
    type="button"
    class="block mx-auto p-0 bg-transparent border-0 cursor-zoom-in"
    aria-label={alt ? `Enlarge image: ${alt}` : "Enlarge image"}
    onclick={() => (open = true)}
  >
    <img
      src={resolvedSrc}
      {alt}
      title={title || undefined}
      loading="lazy"
      decoding="async"
      class="mx-auto my-0 max-w-full h-auto rounded-lg border border-zinc-700"
    />
  </button>
  {#if title}
    <span class="block mt-1 text-center text-sm text-white/50">{title}</span>
  {/if}
</span>

{#if open}
  <span
    class="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 p-4 bg-black/85 backdrop-blur-sm cursor-zoom-out"
    role="dialog"
    aria-modal="true"
    aria-label={alt || "Enlarged image"}
    tabindex="-1"
    onclick={() => (open = false)}
    onkeydown={onKeydown}
  >
    <img
      src={resolvedSrc}
      {alt}
      class="max-w-[95vw] max-h-[85vh] w-auto h-auto my-0 object-contain rounded-lg border border-zinc-700"
    />
    {#if title}
      <span class="block text-center text-md text-white/70">{title}</span>
    {/if}
  </span>
{/if}
