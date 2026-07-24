<script lang="ts">
  import { resolve } from "$app/paths";

  let {
    name = "Unknown",
    href = "#",
    selected = false,
  }: {
    name?: string;
    href?: string;
    selected?: boolean;
  } = $props();

  let hovered = $state(false);

  const active = $derived(hovered || selected);
</script>

<a
  href={resolve(`/${href}`)}
  class="flex h-10 flex-col justify-center rounded-2xl px-1 text-white"
  aria-current={selected ? "page" : undefined}
  onmouseenter={() => (hovered = true)}
  onmouseleave={() => (hovered = false)}
>
  <span>{name}</span>

  <div
    class="h-0.5 bg-white transition-transform duration-300 ease-out"
    class:origin-left={active}
    class:origin-right={!active}
    class:scale-x-100={active}
    class:scale-x-0={!active}
  ></div>
</a>
