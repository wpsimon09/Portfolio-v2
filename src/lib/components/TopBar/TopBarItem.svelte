<script lang="ts">
  let { name = "Unknown", selected = false } = $props();

  let hovered = $state(false);

  const active = $derived(hovered || selected);
</script>

<button
  class="flex h-10 flex-col justify-center rounded-2xl pl-1 text-white"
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
</button>
