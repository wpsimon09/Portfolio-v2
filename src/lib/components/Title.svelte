<script lang="ts">
  import Portfolio from "$lib";
  import { onMount } from "svelte";

  let {
    isVisible = true,
  }: {
    isVisible?: boolean;
  } = $props();

  let isLoading = $state(true);
  let portfolio: Portfolio | null = null;

  const controls = ["W", "A", "S", "D"];

  onMount(() => {
    let destroyed = false;

    const instance = new Portfolio();
    portfolio = instance;

    instance
      .Run()
      .then(() => {
        if (destroyed) return;

        isLoading = false;

        if (isVisible) {
          instance.Continue();
        } else {
          instance.Stop();
        }
      })
      .catch((error) => {
        // loading errors after leaving the page are expected (context is gone)
        if (!destroyed) console.error(error);
      });

    return () => {
      destroyed = true;
      portfolio = null;
      instance.Destroy();
    };
  });

  $effect(() => {
    // This reruns whenever isVisible or isLoading changes.
    if (!portfolio || isLoading) return;

    if (isVisible) {
      portfolio.Continue();
    } else {
      portfolio.Stop();
    }
  });
</script>

{#if isLoading}
  <div
    class="absolute inset-0 z-50 flex items-center justify-center bg-black/80"
  >
    <div class="flex flex-col items-center gap-4">
      <div
        class="h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-white"
      ></div>
      <span class="text-4xl text-white/80">Loading...</span>
      <span class="text-xl text-white/80"
        >This might take a while, because a 3D scene is loading.
      </span>
      <span class="text-xl text-white/80"
        >Feel free to scroll down to browse rest of the page.
      </span>
    </div>
  </div>
{/if}

<section class="relative flex min-h-dvh items-end bg-transparent snap-start">
  <canvas
    id="three-canvas"
    class="absolute inset-0 z-10 h-full w-full pointer-events-none"
  ></canvas>

  {#if !isLoading}
    <div class="relative z-20 mb-2 ml-2 hidden items-center lg:flex">
      <div class="flex h-full w-full flex-col gap-2">
        <div
          class="flex h-15 w-full items-center justify-center gap-5 rounded-2xl border-2 border-white/20 bg-black/60 p-1 px-4 backdrop-blur-3xl"
        >
          <span class="flex items-center text-white">Sun control:</span>

          {#each controls as control}
            <span
              class="flex h-10 w-10 items-center rounded-lg bg-slate-50 p-2 text-center shadow-2xl"
            >
              <span class="w-full text-center">
                {control}
              </span>
            </span>
          {/each}
        </div>
      </div>
    </div>
  {/if}
</section>
